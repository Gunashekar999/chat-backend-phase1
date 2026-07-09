const Chat = require('../models/Chat');
const Message = require('../models/Message');

// @desc    Create or get one-to-one chat
// @route   POST /api/chats
const createOrGetChat = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      });
    }

    // Prevent chatting with yourself
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot create chat with yourself',
      });
    }

    // Check if personal chat already exists
    let chat = await Chat.findOne({
      chatType: 'personal',
      participants: {
        $all: [req.user._id, userId],
      },
    }).populate(
      'participants',
      'name email profilePicture status lastSeen'
    );

    // Return existing chat
    if (chat) {
      return res.status(200).json({
        success: true,
        message: 'Chat already exists',
        data: chat,
      });
    }

    // Create new personal chat
    chat = await Chat.create({
      chatType: 'personal',
      participants: [req.user._id, userId],
    });

    // Populate participant details
    chat = await Chat.findById(chat._id).populate(
      'participants',
      'name email profilePicture status lastSeen'
    );

    return res.status(201).json({
      success: true,
      message: 'Chat created',
      data: chat,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all chats of logged-in user
// @route   GET /api/chats
const getChats = async (req, res, next) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
    })
      .populate(
        'participants',
        'name email profilePicture status lastSeen'
      )
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'sender',
          select: 'name email profilePicture',
        },
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: chats.length,
      data: chats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages of one chat
// @route   GET /api/chats/:chatId/messages
const getMessages = async (req, res, next) => {
  try {
    // Check whether logged-in user belongs to chat
    const chat = await Chat.findOne({
      _id: req.params.chatId,
      participants: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Get all messages using chatId
    const messages = await Message.find({
      chatId: req.params.chatId,
    })
      .populate(
        'sender',
        'name email profilePicture'
      )
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message and emit in real time
// @route   POST /api/chats/:chatId/messages
const sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;

    // Validate message content
    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required',
      });
    }

    // Check whether logged-in user belongs to chat
    const chat = await Chat.findOne({
      _id: req.params.chatId,
      participants: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Save message in MongoDB
    let message = await Message.create({
      chatId: chat._id,
      sender: req.user._id,
      content: content.trim(),
      readBy: [req.user._id],
    });

    // Update last message in chat
    chat.lastMessage = message._id;
    await chat.save();

    // Populate sender details
    message = await Message.findById(message._id).populate(
      'sender',
      'name email profilePicture'
    );

    // Get Socket.IO instance from Express app
    const io = req.app.get('io');

    // Emit actual saved MongoDB message to chat room
    if (io) {
      io.to(chat._id.toString()).emit(
        'message received',
        message
      );

      console.log(
        `Saved message emitted to chat: ${chat._id}`
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Message sent',
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrGetChat,
  getChats,
  getMessages,
  sendMessage,
};