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

// Make Socket.IO available inside controllers
app.set('io', io);

// Socket.IO connection
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // User joins their own personal room
  socket.on('setup', (userId) => {
    if (!userId) return;

    const roomId = userId.toString();

    socket.join(roomId);

    console.log(`User joined room: ${roomId}`);

    socket.emit('connected');
  });

  // User joins a chat room
  socket.on('join chat', (chatId) => {
    if (!chatId) return;

    const roomId = chatId.toString();

    socket.join(roomId);

    console.log(`User joined chat: ${roomId}`);
  });

  // User leaves a chat room
  socket.on('leave chat', (chatId) => {
    if (!chatId) return;

    const roomId = chatId.toString();

    socket.leave(roomId);

    console.log(`User left chat: ${roomId}`);
  });

  // Temporary direct Socket.IO message event
  // Useful for socket-test.html testing
  socket.on('new message', (messageData) => {
    if (!messageData) return;

    const chatId =
      messageData.chatId?._id ||
      messageData.chatId;

    if (!chatId) return;

    const roomId = chatId.toString();

    // Send to other sockets in the same chat room
    socket.to(roomId).emit(
      'message received',
      messageData
    );

    console.log(
      `Real-time message emitted to chat: ${roomId}`
    );
  });

  // Handle disconnect
  socket.on('disconnect', (reason) => {
    console.log(
      `Socket disconnected: ${socket.id}`
    );

    console.log(
      `Disconnect reason: ${reason}`
    );
  });
});

// Connect MongoDB, then start HTTP + Socket.IO server
connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(
        `Server running in ${
          process.env.NODE_ENV || 'development'
        } mode on port ${PORT}`
      );

      console.log('Socket.IO ready');
    });
  })
  .catch((error) => {
    console.error(
      'Database connection failed:',
      error
    );

    process.exit(1);
  });