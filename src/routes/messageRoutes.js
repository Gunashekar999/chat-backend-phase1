const express = require('express');

const {
  getMessages,
  markMessagesAsRead,
  addReaction,
  editMessage,
  deleteMessage,
  searchMessages,
} = require('../controllers/messageController');

const {
  protect,
} = require('../middleware/authMiddleware');

const router = express.Router();

// ======================================
// SEARCH MESSAGES
// GET /api/messages/:chatId/search?q=text
// ======================================

router.get(
  '/:chatId/search',
  protect,
  searchMessages
);

// ======================================
// GET MESSAGES
// GET /api/messages/:chatId
// ======================================

router.get(
  '/:chatId',
  protect,
  getMessages
);

// ======================================
// MARK MESSAGES AS READ
// PUT /api/messages/:chatId/read
// ======================================

router.put(
  '/:chatId/read',
  protect,
  markMessagesAsRead
);

// ======================================
// ADD / UPDATE / REMOVE REACTION
// PUT /api/messages/:messageId/reaction
// ======================================

router.put(
  '/:messageId/reaction',
  protect,
  addReaction
);

// ======================================
// EDIT MESSAGE
// PUT /api/messages/:messageId
// ======================================

router.put(
  '/:messageId',
  protect,
  editMessage
);

// ======================================
// DELETE MESSAGE
// DELETE /api/messages/:messageId
// ======================================

router.delete(
  '/:messageId',
  protect,
  deleteMessage
);

module.exports = router;