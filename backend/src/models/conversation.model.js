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
    enum: [
      'ACTIVE',
      'RESOLVED',
      'OPTED_OUT',
      'HANDED_OFF'
    ],
    default: 'ACTIVE'
  },

  language: {
    type: String,
    enum: ['English', 'Hindi', 'Hinglish', 'Tamil'],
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
  },

  reminderSentAt: { 
    type: Date, 
    default: null 
  },

  handedOffAt: { 
    type: Date, 
    default: null 
  },

  handoffReason: { 
    type: String, 
    default: null 
  },

  context: {

    date: {
      type: String,
      default: null
    },

    slot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', null],
      default: null
    },

    line1: {
      type: String,
      default: null
    },

    landmark: {
      type: String,
      default: null
    },

    city: {
      type: String,
      default: null
    },

    pincode: {
      type: String,
      default: null
    },

    pendingAction: {
      type: String,
      enum: ['RTO_CONFIRMATION', null],
      default: null
    }
  },
  voiceCallSid: {
    type: String,
    default: null,
  },

  voiceCallStatus: {
    type: String,
    enum: [
      'queued',
      'initiated',
      'ringing',
      'in-progress',
      'completed',
      'busy',
      'failed',
      'no-answer',
      'canceled',
      'unknown',
    ],
    default: null,
  },

  voiceCallDuration: {
    type: Number,
    default: 0,
  },

  voiceCallAttemptedAt: {
    type: Date,
    default: null,
  },

  voiceCallUpdatedAt: {
    type: Date,
    default: null,
  }

}, {
  timestamps: true
});

module.exports = mongoose.model(
  'Conversation',
  conversationSchema
);
