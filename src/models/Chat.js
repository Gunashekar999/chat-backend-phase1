const mongoose = require('mongoose');

// ======================================
// CHAT SCHEMA
// ======================================

const chatSchema = new mongoose.Schema(
  {
    // personal | group
    chatType: {
      type: String,
      enum: ['personal', 'group'],
      required: true,
    },

    // Chat members
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],

    // Group fields
    groupName: {
      type: String,
      trim: true,
      default: '',
    },

    groupDescription: {
      type: String,
      trim: true,
      default: '',
    },

    groupImage: {
      type: String,
      default: '',
    },

    groupAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Latest message
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  'Chat',
  chatSchema
);