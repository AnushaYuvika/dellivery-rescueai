const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  awb: {
    type: String,
    required: true,
    index: true
  },

  ndrId: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ['ACTIVE', 'RESOLVED', 'OPTED_OUT', 'HANDED_OFF'],
    default: 'ACTIVE'
  },

  language: {
    type: String,
    default: 'English'
  },

  optedOut: {
    type: Boolean,
    default: false
  },

  resolution: {
    type: String,
    default: null
  },

  lastMessageAt: {
    type: Date,
    default: Date.now
  }
},
{
  timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);