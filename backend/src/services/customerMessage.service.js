
const mongoose = require('mongoose');

const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');

async function saveCustomerMessage(conversationId, text) {
  // 1. Validate conversation ID.
  if (!mongoose.Types.ObjectId.isValid(conversationId)) {
    throw new Error('Invalid conversation ID');
  }

  // 2. Validate customer message.
  if (!text || !text.trim()) {
    throw new Error('Customer message cannot be empty');
  }

  // 3. Find the conversation.
  const conversation = await Conversation.findById(
    conversationId
  );

  if (!conversation) {
    throw new Error('Conversation not found');
  }

  // 4. Do not accept messages in closed conversations.
  if (conversation.status !== 'ACTIVE') {
    throw new Error('Conversation is not active');
  }

  // 5. Save the customer's message.
  const customerMessage = await Message.create({
    conversation: conversation._id,
    sender: 'CUSTOMER',
    text: text.trim()
  });

  // 6. Update the conversation's last message time.
  conversation.lastMessageAt = customerMessage.timestamp;

  await conversation.save();

  return {
    conversationId: conversation._id,
    customerMessage
  };
}

module.exports = {
  saveCustomerMessage
};
