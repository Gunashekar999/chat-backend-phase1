const dns = require('node:dns');
const http = require('http');
const { Server } = require('socket.io');

dns.setServers([
  '8.8.8.8',
  '8.8.4.4',
]);

require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const socketAuth = require('./src/sockets/socketAuth');
const Chat = require('./src/models/Chat');
const Message = require('./src/models/Message');
const User = require('./src/models/User');

const PORT = process.env.PORT || 5000;

// Create HTTP server using Express app
const server = http.createServer(app);

// Attach Socket.IO to HTTP server
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Socket.IO JWT authentication middleware
io.use(socketAuth);

// Make Socket.IO available inside controllers
app.set('io', io);

// ==========================================
// SOCKET.IO CONNECTION
// ==========================================

io.on('connection', async (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Authenticated user from JWT middleware
  console.log(
    `Authenticated user: ${socket.user._id}`
  );

  // Automatically join authenticated user's personal room
  const userRoomId = socket.user._id.toString();
  // ==========================================
// USER ONLINE
// ==========================================

await User.findByIdAndUpdate(
  socket.user._id,
  {
    status: 'online',
  }
);

io.emit('user online', {
  userId: userRoomId,
});

  socket.join(userRoomId);

  console.log(
    `Authenticated user joined personal room: ${userRoomId}`
  );

  // Confirm authenticated socket connection
  socket.emit('connected', {
    message: 'Socket authenticated successfully',
    userId: userRoomId,
  });

  // ==========================================
  // SECURE CHAT ROOM JOIN
  // ==========================================

  socket.on('join chat', async (chatId) => {
    try {
      if (!chatId) {
        socket.emit('chat error', {
          message: 'Chat ID is required',
        });

        return;
      }

      const roomId = chatId.toString();

      // Check whether authenticated user
      // is a participant of this chat
      const chat = await Chat.findOne({
        _id: roomId,
        participants: socket.user._id,
      });

      if (!chat) {
        console.log(
          `Unauthorized chat join attempt by user ${userRoomId}`
        );

        socket.emit('chat error', {
          message:
            'You are not authorized to join this chat',
        });

        return;
      }

      socket.join(roomId);

      console.log(
        `User ${userRoomId} securely joined chat: ${roomId}`
      );

      socket.emit('chat joined', {
        chatId: roomId,
        message: 'Chat room joined successfully',
      });
    } catch (error) {
      console.error(
        'Join chat error:',
        error.message
      );

      socket.emit('chat error', {
        message: 'Failed to join chat room',
      });
    }
  });

  // ==========================================
  // LEAVE CHAT ROOM
  // ==========================================

  socket.on('leave chat', (chatId) => {
    if (!chatId) {
      socket.emit('chat error', {
        message: 'Chat ID is required',
      });

      return;
    }

    const roomId = chatId.toString();

    socket.leave(roomId);

    console.log(
      `User ${userRoomId} left chat: ${roomId}`
    );

    socket.emit('chat left', {
      chatId: roomId,
      message: 'Chat room left successfully',
    });
  });

  // ==========================================
  // SECURE REAL-TIME MESSAGE EVENT
  // ==========================================

  socket.on('new message', async (messageData) => {
    try {
      // Validate message data
      if (!messageData) {
        socket.emit('message error', {
          message: 'Message data is required',
        });

        return;
      }

      // Extract chat ID
      const chatId =
        messageData.chatId?._id ||
        messageData.chatId;

      if (!chatId) {
        socket.emit('message error', {
          message: 'Chat ID is required',
        });

        return;
      }

      // Validate and trim content
      const content =
        typeof messageData.content === 'string'
          ? messageData.content.trim()
          : '';

      if (!content) {
        socket.emit('message error', {
          message: 'Message content is required',
        });

        return;
      }

      // Maximum message length validation
      if (content.length > 2000) {
        socket.emit('message error', {
          message:
            'Message cannot exceed 2000 characters',
        });

        return;
      }

      const roomId = chatId.toString();

      // Check whether authenticated user
      // belongs to this chat
      const chat = await Chat.findOne({
        _id: roomId,
        participants: socket.user._id,
      });

      if (!chat) {
        console.log(
          `Unauthorized message attempt by user ${userRoomId} to chat ${roomId}`
        );

        socket.emit('message error', {
          message:
            'You are not authorized to send messages to this chat',
        });

        return;
      }

      // Require socket to join room before sending
      if (!socket.rooms.has(roomId)) {
        console.log(
          `Message blocked because user ${userRoomId} has not joined chat room ${roomId}`
        );

        socket.emit('message error', {
          message:
            'Join the chat room before sending messages',
        });

        return;
      }

      // ======================================
      // SAVE MESSAGE PERMANENTLY IN MONGODB
      // ======================================

      const savedMessage = await Message.create({
        chatId: roomId,
        sender: socket.user._id,
        content,
        readBy: [socket.user._id],
      });

      // ======================================
      // UPDATE CHAT LAST MESSAGE
      // ======================================

      await Chat.findByIdAndUpdate(
        roomId,
        {
          lastMessage: savedMessage._id,
        }
      );

      console.log(
        `Chat lastMessage updated: ${savedMessage._id}`
      );

      // ======================================
      // POPULATE SENDER DETAILS
      // ======================================

      await savedMessage.populate(
        'sender',
        'name email'
      );

      // ======================================
      // BUILD SECURE RESPONSE PAYLOAD
      // ======================================

      const secureMessageData = {
        _id: savedMessage._id,
        chatId: savedMessage.chatId,
        sender: savedMessage.sender,
        content: savedMessage.content,
        readBy: savedMessage.readBy,
        createdAt: savedMessage.createdAt,
        updatedAt: savedMessage.updatedAt,
      };

      // ======================================
      // EMIT MESSAGE TO CHAT ROOM
      // ======================================

      io.to(roomId).emit(
        'message received',
        secureMessageData
      );

      console.log(
        `Authorized real-time message emitted by user ${userRoomId} to chat: ${roomId}`
      );
    } catch (error) {
      console.error(
        'New message socket error:',
        error.message
      );

      socket.emit('message error', {
        message:
          'Failed to send real-time message',
      });
    }
  });

  // ==========================================
  // REAL-TIME MESSAGE READ RECEIPT
  // ==========================================

  socket.on(
    'mark messages read',
    async (chatId) => {
      try {
        // Validate chat ID
        if (!chatId) {
          socket.emit('message error', {
            message: 'Chat ID is required',
          });

          return;
        }

        const roomId = chatId.toString();

        // ====================================
        // VERIFY USER BELONGS TO CHAT
        // ====================================

        const chat = await Chat.findOne({
          _id: roomId,
          participants: socket.user._id,
        });

        if (!chat) {
          console.log(
            `Unauthorized read attempt by user ${userRoomId} in chat ${roomId}`
          );

          socket.emit('message error', {
            message:
              'You are not authorized to access this chat',
          });

          return;
        }

        // ====================================
        // REQUIRE USER TO JOIN CHAT ROOM
        // ====================================

        if (!socket.rooms.has(roomId)) {
          socket.emit('message error', {
            message:
              'Join the chat room before marking messages as read',
          });

          return;
        }

        // ====================================
        // MARK OTHER USERS' MESSAGES AS READ
        // ====================================

        const result = await Message.updateMany(
          {
            chatId: roomId,

            sender: {
              $ne: socket.user._id,
            },

            readBy: {
              $ne: socket.user._id,
            },
          },
          {
            $addToSet: {
              readBy: socket.user._id,
            },
          }
        );

        // ====================================
        // NOTIFY CHAT ROOM IN REAL TIME
        // ====================================

        io.to(roomId).emit(
          'messages read',
          {
            chatId: roomId,
            readBy: userRoomId,
            modifiedCount:
              result.modifiedCount || 0,
          }
        );

        console.log(
          `Messages marked as read by user ${userRoomId} in chat ${roomId}`
        );

        console.log(
          `Messages updated: ${result.modifiedCount || 0}`
        );
      } catch (error) {
        console.error(
          'Mark messages read socket error:',
          error.message
        );

        socket.emit('message error', {
          message:
            'Failed to mark messages as read',
        });
      }
    }
  );
  // ==========================================
// TYPING
// ==========================================

socket.on('typing', ({ chatId }) => {
  socket.to(chatId).emit('typing', {
    userId: socket.user._id,
    name: socket.user.name,
  });
});

// ==========================================
// STOP TYPING
// ==========================================

socket.on('stop typing', ({ chatId }) => {
  socket.to(chatId).emit('stop typing', {
    userId: socket.user._id,
  });
});

// ==========================================
// HANDLE DISCONNECT
// ==========================================

socket.on('disconnect', async (reason) => {
  try {
    await User.findByIdAndUpdate(
      socket.user._id,
      {
        status: 'offline',
        lastSeen: new Date(),
      }
    );

    io.emit('user offline', {
      userId: userRoomId,
      lastSeen: new Date(),
    });

    console.log(`Socket disconnected: ${socket.id}`);
    console.log(`Authenticated user disconnected: ${userRoomId}`);
    console.log(`Disconnect reason: ${reason}`);
  } catch (error) {
    console.error('Disconnect error:', error.message);
  }
});
//
});


// ==========================================
// CONNECT DATABASE AND START SERVER
// ==========================================

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(
        `Server running in ${
          process.env.NODE_ENV || 'development'
        } mode on port ${PORT}`
      );

      console.log(
        'Socket.IO ready with JWT authentication'
      );
    });
  })
  .catch((error) => {
    console.error(
      'Database connection failed:',
      error
    );

    process.exit(1);
  });