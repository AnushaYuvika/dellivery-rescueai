const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },

  sender: {
    type: String,
    enum: ['CUSTOMER', 'AGENT'],
    required: true
  },

  text: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

messageSchema.index({ conversation: 1, timestamp: 1 });

module.exports = mongoose.model('Message', messageSchema);