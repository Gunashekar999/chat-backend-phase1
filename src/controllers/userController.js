const User = require('../models/User');

// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: req.user });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, profilePicture } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (profilePicture) user.profilePicture = profilePicture;

    const updatedUser = await user.save();

    res.status(200).json({ success: true, data: updatedUser });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/users?search=keyword
// @access  Private
const searchUsers = async (req, res, next) => {
  try {
    const keyword = req.query.search
      ? {
          $or: [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
          ],
        }
      : {};

    // Exclude the requesting user from their own search results
    const users = await User.find({ ...keyword, _id: { $ne: req.user._id } }).select(
      'name email profilePicture status lastSeen'
    );

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name email profilePicture status lastSeen bio'
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/users/contacts/:id
// @access  Private
const addContact = async (req, res, next) => {
  try {
    const contactId = req.params.id;

    if (contactId === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot add yourself as a contact' });
    }

    const contactUser = await User.findById(contactId);
    if (!contactUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = await User.findById(req.user._id);

    if (user.contacts.includes(contactId)) {
      return res.status(400).json({ success: false, message: 'User is already in your contacts' });
    }

    user.contacts.push(contactId);
    await user.save();

    res.status(200).json({ success: true, message: 'Contact added', data: user.contacts });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/users/contacts
// @access  Private
const getContacts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'contacts',
      'name email profilePicture status lastSeen'
    );

    res.status(200).json({ success: true, count: user.contacts.length, data: user.contacts });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  searchUsers,
  getUserById,
  addContact,
  getContacts,
};
