const express = require('express');
const {
  getProfile,
  updateProfile,
  searchUsers,
  getUserById,
  addContact,
  getContacts,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes below require a valid JWT
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

router.get('/contacts', getContacts);
router.post('/contacts/:id', addContact);

router.get('/', searchUsers); // GET /api/users?search=keyword
router.get('/:id', getUserById);

module.exports = router;
