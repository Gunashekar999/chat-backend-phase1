const express = require('express');

const {
  createOrGetChat,
  getChats,
  getMessages,
  sendMessage,
} = require('../controllers/chatController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All chat routes require JWT
router.use(protect);

// Chat routes
router.route('/')
  .get(getChats)
  .post(createOrGetChat);

// Message routes
router.route('/:chatId/messages')
  .get(getMessages)
  .post(sendMessage);

module.exports = router;