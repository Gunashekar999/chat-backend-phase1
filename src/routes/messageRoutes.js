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

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Message Management APIs
 */

/**
 * @swagger
 * /api/messages/{chatId}/search:
 *   get:
 *     summary: Search messages in a chat
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         example: hello
 *     responses:
 *       200:
 *         description: Matching messages found
 */
// SEARCH MESSAGES
router.get(
  '/:chatId/search',
  protect,
  searchMessages
);

/**
 * @swagger
 * /api/messages/{chatId}:
 *   get:
 *     summary: Get all messages of a chat
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Messages retrieved successfully
 */
// GET MESSAGES
router.get(
  '/:chatId',
  protect,
  getMessages
);

/**
 * @swagger
 * /api/messages/{chatId}/read:
 *   put:
 *     summary: Mark all messages in a chat as read
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Messages marked as read
 */
// MARK MESSAGES AS READ
router.put(
  '/:chatId/read',
  protect,
  markMessagesAsRead
);

/**
 * @swagger
 * /api/messages/{messageId}/reaction:
 *   put:
 *     summary: Add, update or remove a reaction
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - emoji
 *             properties:
 *               emoji:
 *                 type: string
 *                 example: 👍
 *     responses:
 *       200:
 *         description: Reaction updated successfully
 */
// ADD / UPDATE / REMOVE REACTION
router.put(
  '/:messageId/reaction',
  protect,
  addReaction
);

/**
 * @swagger
 * /api/messages/{messageId}:
 *   put:
 *     summary: Edit a message
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: Updated message
 *     responses:
 *       200:
 *         description: Message updated successfully
 */
// EDIT MESSAGE
router.put(
  '/:messageId',
  protect,
  editMessage
);

/**
 * @swagger
 * /api/messages/{messageId}:
 *   delete:
 *     summary: Delete a message
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Message deleted successfully
 */
// DELETE MESSAGE
router.delete(
  '/:messageId',
  protect,
  deleteMessage
);

module.exports = router;