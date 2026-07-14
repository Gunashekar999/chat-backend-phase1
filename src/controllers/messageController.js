const mongoose = require('mongoose');
const Message = require('../models/Message');
const Chat = require('../models/Chat');

// ======================================
// GET ALL MESSAGES OF A CHAT
// GET /api/messages/:chatId
// ======================================

exports.getMessages = async (req, res, next) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Chat ID',
      });
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Verify user belongs to chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id,
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message:
          'You are not authorized to access this chat',
      });
    }

    const messages = await Message.find({
      chatId,
    })
      .populate(
        'sender',
        'name email profilePicture'
      )
      .populate(
        'reactions.user',
        'name profilePicture'
      )
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments({
      chatId,
    });

    res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// MARK MESSAGES AS READ
// PUT /api/messages/:chatId/read
// ======================================

exports.markMessagesAsRead = async (
  req,
  res,
  next
) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Chat ID',
      });
    }

    // Verify user belongs to chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id,
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message:
          'You are not authorized to access this chat',
      });
    }

    const result = await Message.updateMany(
      {
        chatId,
        sender: {
          $ne: req.user._id,
        },
        readBy: {
          $ne: req.user._id,
        },
      },
      {
        $addToSet: {
          readBy: req.user._id,
        },
      }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
      modifiedCount:
        result.modifiedCount || 0,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// ADD / UPDATE / REMOVE REACTION
// PUT /api/messages/:messageId/reaction
// ======================================

exports.addReaction = async (
  req,
  res,
  next
) => {
  try {
    const { messageId } = req.params;
    const { reaction } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(
        messageId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Message ID',
      });
    }

    if (!reaction) {
      return res.status(400).json({
        success: false,
        message: 'Reaction is required',
      });
    }

    const message = await Message.findById(
      messageId
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    const existingReaction =
      message.reactions.find(
        (r) =>
          r.user.toString() ===
          req.user._id.toString()
      );

    if (existingReaction) {
      if (
        existingReaction.emoji ===
        reaction
      ) {
        message.reactions =
          message.reactions.filter(
            (r) =>
              r.user.toString() !==
              req.user._id.toString()
          );
      } else {
        existingReaction.emoji =
          reaction;
      }
    } else {
      message.reactions.push({
        user: req.user._id,
        emoji: reaction,
      });
    }

    await message.save();

    const updatedMessage =
      await Message.findById(message._id)
        .populate(
          'sender',
          'name email profilePicture'
        )
        .populate(
          'reactions.user',
          'name profilePicture'
        );
            const io = req.app.get('io');

    if (io) {
      io.to(
        updatedMessage.chatId.toString()
      ).emit(
        'reaction updated',
        updatedMessage
      );
    }

    res.status(200).json({
      success: true,
      message: 'Reaction updated',
      data: updatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// EDIT MESSAGE
// PUT /api/messages/:messageId
// ======================================

exports.editMessage = async (
  req,
  res,
  next
) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(
        messageId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Message ID',
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message:
          'Message content is required',
      });
    }

    const message =
      await Message.findById(
        messageId
      );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Only sender can edit
    if (
      message.sender.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          'You can edit only your own messages',
      });
    }

    message.content = content.trim();
    message.edited = true;

    await message.save();

    const updatedMessage =
      await Message.findById(
        message._id
      )
        .populate(
          'sender',
          'name email profilePicture'
        )
        .populate(
          'reactions.user',
          'name profilePicture'
        );

    const io = req.app.get('io');

    if (io) {
      io.to(
        updatedMessage.chatId.toString()
      ).emit(
        'message edited',
        updatedMessage
      );
    }

    res.status(200).json({
      success: true,
      message:
        'Message edited successfully',
      data: updatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// DELETE MESSAGE
// DELETE /api/messages/:messageId
// ======================================

exports.deleteMessage = async (
  req,
  res,
  next
) => {
  try {
    const { messageId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        messageId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Message ID',
      });
    }

    const message =
      await Message.findById(
        messageId
      );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    if (
      message.sender.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          'You can delete only your own messages',
      });
    }

    const chatId = message.chatId;

    await Message.findByIdAndDelete(
      messageId
    );

    if (io) {
      io.to(chatId.toString()).emit(
        'message deleted',
        {
          messageId,
        }
      );
    }

    res.status(200).json({
      success: true,
      message:
        'Message deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
// ======================================
// SEARCH MESSAGES
// GET /api/messages/:chatId/search?q=text
// ======================================

exports.searchMessages = async (
  req,
  res,
  next
) => {
  try {
    const { chatId } = req.params;
    const { q } = req.query;

    if (
      !mongoose.Types.ObjectId.isValid(chatId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Chat ID',
      });
    }

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Search text is required',
      });
    }

    // Verify user belongs to chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id,
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message:
          'You are not authorized to access this chat',
      });
    }

    const messages = await Message.find({
      chatId,
      content: {
        $regex: q,
        $options: 'i',
      },
    })
      .populate(
        'sender',
        'name email profilePicture'
      )
      .populate(
        'reactions.user',
        'name profilePicture'
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};