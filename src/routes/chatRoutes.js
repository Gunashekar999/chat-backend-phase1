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

/**
 * @swagger
 * tags:
 *   name: Chats
 *   description: Chat and Message Management APIs
 */

// ======================================
// PROTECTED ROUTES
// ======================================

router.use(protect);

/**
 * @swagger
 * /api/chats:
 *   get:
 *     summary: Get all chats of the logged-in user
 *     tags: [Chats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of chats
 */
// Get all chats
router.get('/', getChats);

/**
 * @swagger
 * /api/chats:
 *   post:
 *     summary: Create or get a one-to-one chat
 *     tags: [Chats]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 687123456789abcdef123456
 *     responses:
 *       201:
 *         description: Chat created successfully
 *       200:
 *         description: Existing chat returned
 */
// Create personal chat
router.post('/', createOrGetChat);

/**
 * @swagger
 * /api/chats/group:
 *   post:
 *     summary: Create a new group chat
 *     tags: [Chats]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - groupName
 *               - participants
 *             properties:
 *               groupName:
 *                 type: string
 *                 example: Project Team
 *               participants:
 *                 type: array
 *                 items:
 *                   type: string
 *               groupDescription:
 *                 type: string
 *               groupImage:
 *                 type: string
 *     responses:
 *       201:
 *         description: Group created successfully
 */
// Create group
router.post('/group', createGroup);

/**
 * @swagger
 * /api/chats/group/{chatId}:
 *   put:
 *     summary: Rename a group
 *     tags: [Chats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               groupName:
 *                 type: string
 *                 example: New Group Name
 *     responses:
 *       200:
 *         description: Group renamed successfully
 */
// Rename group
router.put('/group/:chatId', renameGroup);

/**
 * @swagger
 * /api/chats/group/{chatId}/add:
 *   put:
 *     summary: Add a member to the group
 *     tags: [Chats]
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
 *         description: Member added successfully
 */
// Add member
router.put('/group/:chatId/add', addMember);

/**
 * @swagger
 * /api/chats/group/{chatId}/remove:
 *   put:
 *     summary: Remove a member from the group
 *     tags: [Chats]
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
 *         description: Member removed successfully
 */
// Remove member
router.put('/group/:chatId/remove', removeMember);

/**
 * @swagger
 * /api/chats/group/{chatId}/leave:
 *   put:
 *     summary: Leave a group
 *     tags: [Chats]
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
 *         description: Left the group successfully
 */
// Leave group
router.put('/group/:chatId/leave', leaveGroup);

/**
 * @swagger
 * /api/chats/group/{chatId}/admin:
 *   put:
 *     summary: Transfer group admin rights
 *     tags: [Chats]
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
 *         description: Group admin transferred successfully
 */
// Transfer group admin
router.put('/group/:chatId/admin', transferGroupAdmin);

/**
 * @swagger
 * /api/chats/{chatId}/messages:
 *   get:
 *     summary: Get all messages of a chat
 *     tags: [Chats]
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
 *         description: List of messages
 */
// Get messages
router.get('/:chatId/messages', getMessages);

/**
 * @swagger
 * /api/chats/{chatId}/messages:
 *   post:
 *     summary: Send a new message
 *     tags: [Chats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chatId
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
 *                 example: Hello everyone!
 *     responses:
 *       201:
 *         description: Message sent successfully
 */
// Send message
router.post('/:chatId/messages', sendMessage);

module.exports = router;