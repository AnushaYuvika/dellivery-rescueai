
const Conversation = require("../models/conversation.model");

const CONTEXT_FIELDS = [
  "date",
  "slot",
  "line1",
  "landmark",
  "city",
  "pincode"
];

function sanitizeDetails(details = {}) {
  const clean = {};

  for (const field of CONTEXT_FIELDS) {
    const value = details[field];

    if (typeof value !== "string" || !value.trim()) {
      continue;
    }

    const trimmed = value.trim();

    if (field === "slot") {
      if (!["morning", "afternoon", "evening"].includes(trimmed)) {
        continue;
      }
    }

    if (field === "pincode") {
      if (!/^[1-9]\d{5}$/.test(trimmed)) {
        continue;
      }
    }

    clean[field] = trimmed;
  }

  return clean;
}

async function updateConversationContext(conversationId, details = {}) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  const current = conversation.context?.toObject
    ? conversation.context.toObject()
    : { ...(conversation.context || {}) };

  const cleanDetails = sanitizeDetails(details);

  const updated = {
    ...current,
    ...cleanDetails,
    pendingAction: current.pendingAction || null
  };

  conversation.context = updated;

  await conversation.save();

  return updated;
}

async function getConversationContext(conversationId) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  return conversation.context || {};
}

module.exports = {
  updateConversationContext,
  getConversationContext
};
