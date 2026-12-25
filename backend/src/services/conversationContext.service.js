const Conversation = require("../models/conversation.model");

async function updateConversationContext(conversationId, details = {}) {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new Error("Conversation not found");
  const current = conversation.context || {};
  const fields = ["date", "slot", "line1", "landmark", "city", "pincode"];
  const updated = {};
  for (const field of fields)
    updated[field] = details[field] || current[field] || null;
  updated.pendingAction = current.pendingAction || null;
  conversation.context = updated;
  await conversation.save();
  return updated;
}

async function getConversationContext(conversationId) {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new Error("Conversation not found");
  return conversation.context || {};
}
module.exports = { updateConversationContext, getConversationContext };
