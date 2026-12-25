const mongoose = require("mongoose");
const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const { processDeliveryMessage } = require("./deliveryWorkflow.service");

// Evaluation keys are held only in memory; never persisted or logged.
const conversationApiKeys = new Map();
const KEY_TTL = 6 * 60 * 60 * 1000;
const inFlight = new Map();
function setConversationApiKey(id, apiKey) {
  conversationApiKeys.set(String(id), {
    apiKey,
    expiresAt: Date.now() + KEY_TTL,
  });
}
function getConversationApiKey(id) {
  const entry = conversationApiKeys.get(String(id));
  if (!entry || Date.now() > entry.expiresAt) {
    conversationApiKeys.delete(String(id));
    throw new Error(
      "Evaluation API key is unavailable or expired. Start a new evaluation conversation.",
    );
  }
  return entry.apiKey;
}

async function processEvalMessage(conversationId, text) {
  if (!mongoose.Types.ObjectId.isValid(conversationId))
    throw new Error("Invalid conversation ID");
  if (typeof text !== "string" || !text.trim())
    throw new Error("Customer message is required");
  const normalized = text.trim();
  const lockKey = `${conversationId}:${normalized.toLowerCase()}`;
  if (inFlight.has(lockKey)) return inFlight.get(lockKey);

  const task = (async () => {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) throw new Error("Conversation not found");
    if (conversation.optedOut || conversation.status === "OPTED_OUT") {
      return {
        conversation_id: String(conversation._id),
        messages: [],
        action: "OPTED_OUT",
      };
    }
    if (["RESOLVED", "HANDED_OFF"].includes(conversation.status)) {
      return {
        conversation_id: String(conversation._id),
        messages: [],
        action: conversation.status,
      };
    }

    // If the exact same message was received moments ago, replay the saved
    // agent response instead of executing the workflow/TMS write twice.
    const recentCustomer = await Message.findOne({
      conversation: conversation._id,
      sender: "CUSTOMER",
      text: normalized,
      createdAt: { $gte: new Date(Date.now() - 15000) },
    }).sort({ createdAt: -1 });
    if (recentCustomer) {
      const priorAgent = await Message.findOne({
        conversation: conversation._id,
        sender: "AGENT",
        createdAt: { $gte: recentCustomer.createdAt },
      }).sort({ createdAt: 1 });
      if (priorAgent)
        return {
          conversation_id: String(conversation._id),
          messages: [{ text: priorAgent.text }],
        };
    }

    const apiKey = getConversationApiKey(conversationId);
    const customerMessage = await Message.create({
      conversation: conversation._id,
      sender: "CUSTOMER",
      text: normalized,
    });
    conversation.lastMessageAt = customerMessage.createdAt || new Date();
    await conversation.save();

    const result = await processDeliveryMessage(
      conversation,
      normalized,
      apiKey,
    );
    if (!result?.reply) throw new Error("Agent response was not generated");
    const agentMessage = await Message.create({
      conversation: conversation._id,
      sender: "AGENT",
      text: result.reply,
    });
    await Conversation.updateOne(
      { _id: conversation._id },
      { $set: { lastMessageAt: agentMessage.createdAt || new Date() } },
    );
    return {
      conversation_id: String(conversation._id),
      messages: [{ text: agentMessage.text }],
    };
  })();

  inFlight.set(lockKey, task);
  try {
    return await task;
  } finally {
    inFlight.delete(lockKey);
  }
}

module.exports = { processEvalMessage, setConversationApiKey };
