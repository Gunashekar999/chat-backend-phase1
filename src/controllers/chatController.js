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
      participants: [
        req.user._id,
        userId,
      ],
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
// ======================================
// CREATE GROUP CHAT
// @route POST /api/chats/group
// ======================================

const createGroup = async (req, res, next) => {
  try {
    const {
      groupName,
      participants,
      groupDescription,
      groupImage,
    } = req.body;

    if (!groupName || !groupName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Group name is required',
      });
    }

    if (
      !Array.isArray(participants) ||
      participants.length < 2
    ) {
      return res.status(400).json({
        success: false,
        message:
          'A group must contain at least 3 members including you',
      });
    }

    const members = [
      ...new Set([
        req.user._id.toString(),
        ...participants,
      ]),
    ];

    const group = await Chat.create({
      chatType: 'group',
      participants: members,
      groupName: groupName.trim(),
      groupDescription:
        groupDescription || '',
      groupImage:
        groupImage || '',
      groupAdmin: req.user._id,
    });

    const populatedGroup =
      await Chat.findById(group._id)
        .populate(
          'participants',
          'name email profilePicture status lastSeen'
        )
        .populate(
          'groupAdmin',
          'name email profilePicture'
        );

    return res.status(201).json({
      success: true,
      message:
        'Group created successfully',
      data: populatedGroup,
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
      .sort({
        updatedAt: -1,
      });

    // ======================================
    // ADD UNREAD MESSAGE COUNT TO EACH CHAT
    // ======================================

    const chatsWithUnreadCount =
      await Promise.all(
        chats.map(async (chat) => {
          const unreadCount =
            await Message.countDocuments({
              chatId: chat._id,

              // Do not count user's own messages
              sender: {
                $ne: req.user._id,
              },

              // Count messages where current
              // user is not inside readBy
              readBy: {
                $ne: req.user._id,
              },
            });

          return {
            ...chat.toObject(),
            unreadCount,
          };
        })
      );

    return res.status(200).json({
      success: true,
      count: chatsWithUnreadCount.length,
      data: chatsWithUnreadCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages of one chat
// @route   GET /api/chats/:chatId/messages
const getMessages = async (req, res, next) => {
  try {
    // Check whether logged-in user
    // belongs to chat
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
      .sort({
        createdAt: 1,
      });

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
    const rawContent = req.body.content;

    // ======================================
    // VALIDATE MESSAGE CONTENT
    // ======================================

    const content =
      typeof rawContent === 'string'
        ? rawContent.trim()
        : '';

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required',
      });
    }

    // Keep HTTP API validation consistent
    // with Socket.IO validation
    if (content.length > 2000) {
      return res.status(400).json({
        success: false,
        message:
          'Message cannot exceed 2000 characters',
      });
    }

    // ======================================
    // CHECK CHAT AUTHORIZATION
    // ======================================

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

    // ======================================
    // SAVE MESSAGE IN MONGODB
    // ======================================

    let message = await Message.create({
      chatId: chat._id,
      sender: req.user._id,
      content,
      readBy: [
        req.user._id,
      ],
    });

    // ======================================
    // UPDATE CHAT LAST MESSAGE
    // ======================================

    chat.lastMessage = message._id;

    await chat.save();

    // ======================================
    // POPULATE SENDER DETAILS
    // ======================================

    message = await Message.findById(
      message._id
    ).populate(
      'sender',
      'name email profilePicture'
    );

    // ======================================
    // GET SOCKET.IO INSTANCE
    // ======================================

    const io = req.app.get('io');

    // ======================================
    // EMIT SAVED MESSAGE IN REAL TIME
    // ======================================

    if (io) {
      io.to(
        chat._id.toString()
      ).emit(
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
// ======================================
// RENAME GROUP
// PUT /api/chats/group/:chatId
// ======================================

const renameGroup = async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const { groupName } = req.body;

    if (!groupName || !groupName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Group name is required',
      });
    }

    const group = await Chat.findOne({
      _id: chatId,
      chatType: 'group',
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Only admin can rename
    if (
      group.groupAdmin.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          'Only group admin can rename the group',
      });
    }

    group.groupName = groupName.trim();

    await group.save();

    const updatedGroup =
      await Chat.findById(group._id)
        .populate(
          'participants',
          'name email profilePicture'
        )
        .populate(
          'groupAdmin',
          'name email'
        );

    res.status(200).json({
      success: true,
      message: 'Group renamed successfully',
      data: updatedGroup,
    });
  } catch (error) {
    next(error);
  }
};
// ======================================
// ADD MEMBER TO GROUP
// PUT /api/chats/group/:chatId/add
// ======================================

const addMember = async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const group = await Chat.findOne({
      _id: chatId,
      chatType: 'group',
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Only admin can add members
    if (
      group.groupAdmin.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only group admin can add members',
      });
    }

    // Already a member?
    if (
      group.participants.some(
        (member) =>
          member.toString() === userId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'User is already in the group',
      });
    }

    group.participants.push(userId);

    await group.save();

    const updatedGroup = await Chat.findById(group._id)
      .populate(
        'participants',
        'name email profilePicture status lastSeen'
      )
      .populate(
        'groupAdmin',
        'name email profilePicture'
      );

    return res.status(200).json({
      success: true,
      message: 'Member added successfully',
      data: updatedGroup,
    });
  } catch (error) {
    next(error);
  }
};
// ======================================
// REMOVE MEMBER FROM GROUP
// PUT /api/chats/group/:chatId/remove
// ======================================

const removeMember = async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const group = await Chat.findOne({
      _id: chatId,
      chatType: 'group',
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Only admin can remove members
    if (
      group.groupAdmin.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only group admin can remove members',
      });
    }

    // Admin cannot remove themselves
    if (userId === group.groupAdmin.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Group admin cannot remove themselves',
      });
    }

    // Check member exists
    const exists = group.participants.some(
      (member) => member.toString() === userId
    );

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'User is not in the group',
      });
    }

    group.participants = group.participants.filter(
      (member) => member.toString() !== userId
    );

    await group.save();

    const updatedGroup = await Chat.findById(group._id)
      .populate(
        'participants',
        'name email profilePicture status lastSeen'
      )
      .populate(
        'groupAdmin',
        'name email profilePicture'
      );

    return res.status(200).json({
      success: true,
      message: 'Member removed successfully',
      data: updatedGroup,
    });
  } catch (error) {
    next(error);
  }
};
// ======================================
// LEAVE GROUP
// PUT /api/chats/group/:chatId/leave
// ======================================

const leaveGroup = async (req, res, next) => {
  try {
    const { chatId } = req.params;

    const group = await Chat.findOne({
      _id: chatId,
      chatType: 'group',
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check membership
    const isMember = group.participants.some(
      (member) =>
        member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this group',
      });
    }

    // Admin cannot leave while still admin
    if (
      group.groupAdmin &&
      group.groupAdmin.toString() === req.user._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Transfer admin rights before leaving the group',
      });
    }

    group.participants = group.participants.filter(
      (member) =>
        member.toString() !== req.user._id.toString()
    );

    await group.save();

    const updatedGroup = await Chat.findById(group._id)
      .populate(
        'participants',
        'name email profilePicture status lastSeen'
      )
      .populate(
        'groupAdmin',
        'name email profilePicture'
      );

    res.status(200).json({
      success: true,
      message: 'You left the group successfully',
      data: updatedGroup,
    });
  } catch (error) {
    next(error);
  }
};
// ======================================
// TRANSFER GROUP ADMIN
// PUT /api/chats/group/:chatId/admin
// ======================================

const transferGroupAdmin = async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const group = await Chat.findOne({
      _id: chatId,
      chatType: 'group',
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Only current admin can transfer admin
    if (
      group.groupAdmin.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          'Only current admin can transfer admin rights',
      });
    }

    // New admin must be a group member
    const isMember = group.participants.some(
      (member) =>
        member.toString() === userId
    );

    if (!isMember) {
      return res.status(400).json({
        success: false,
        message:
          'Selected user is not a group member',
      });
    }

    group.groupAdmin = userId;

    await group.save();

    const updatedGroup =
      await Chat.findById(group._id)
        .populate(
          'participants',
          'name email profilePicture status lastSeen'
        )
        .populate(
          'groupAdmin',
          'name email profilePicture'
        );

    res.status(200).json({
      success: true,
      message:
        'Group admin transferred successfully',
      data: updatedGroup,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrGetChat,
  createGroup,
  renameGroup,
  addMember,
  removeMember,
  leaveGroup,
  transferGroupAdmin,
  getChats,
  getMessages,
  sendMessage,
};