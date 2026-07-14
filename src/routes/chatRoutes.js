const express = require('express');

const {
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
} = require('../controllers/chatController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ======================================
// PROTECTED ROUTES
// ======================================

router.use(protect);

// ======================================
// CHAT ROUTES
// ======================================

// Get all chats
router.get('/', getChats);

// Create personal chat
router.post('/', createOrGetChat);

// Create group
router.post('/group', createGroup);

// Rename group
router.put('/group/:chatId', renameGroup);

// Add member
router.put('/group/:chatId/add', addMember);

// Remove member
router.put('/group/:chatId/remove', removeMember);

// Leave group
router.put('/group/:chatId/leave', leaveGroup);

// Transfer group admin
router.put('/group/:chatId/admin', transferGroupAdmin);

// ======================================
// MESSAGE ROUTES
// ======================================

// Get messages
router.get('/:chatId/messages', getMessages);

// Send message
router.post('/:chatId/messages', sendMessage);

module.exports = router;