const mongoose = require("mongoose");
const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const { getLocalizedReply } = require("../services/responseLanguage.service");

async function listConversations(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const items = await Conversation.find(filter)
    .sort({ updatedAt: -1 })
    .limit(Math.min(Number(req.query.limit) || 50, 100))
    .lean();
  return res.json({ success: true, count: items.length, data: items });
}
async function getConversationMessages(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid conversation ID" });
  const conversation = await Conversation.findById(req.params.id).lean();
  if (!conversation)
    return res
      .status(404)
      .json({ success: false, message: "Conversation not found" });
  const messages = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .lean();
  return res.json({ success: true, conversation, messages });
}
async function getOpsMetrics(req, res) {
  const [total, active, resolved, handedOff, optedOut, rescued] =
    await Promise.all([
      Conversation.countDocuments({}),
      Conversation.countDocuments({ status: "ACTIVE" }),
      Conversation.countDocuments({ status: "RESOLVED" }),
      Conversation.countDocuments({ status: "HANDED_OFF" }),
      Conversation.countDocuments({ status: "OPTED_OUT" }),
      Conversation.countDocuments({
        resolution: { $in: ["DELIVERY_RESCHEDULED", "ADDRESS_UPDATED"] },
      }),
    ]);
  const resolvedDocs = await Conversation.find(
    { status: "RESOLVED" },
    { createdAt: 1, updatedAt: 1 },
  ).lean();
  const avgResolutionMinutes = resolvedDocs.length
    ? Number(
        (
          resolvedDocs.reduce(
            (sum, c) => sum + (new Date(c.updatedAt) - new Date(c.createdAt)),
            0,
          ) /
          resolvedDocs.length /
          60000
        ).toFixed(1),
      )
    : 0;
  return res.json({
    success: true,
    data: {
      contacted: total,
      avgResolutionMinutes,
      total,
      active,
      resolved,
      handedOff,
      optedOut,
      rescued,
      rescueRate: total ? Number(((rescued / total) * 100).toFixed(2)) : 0,
    },
  });
}
async function handoffConversation(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid conversation ID" });
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation)
    return res
      .status(404)
      .json({ success: false, message: "Conversation not found" });
  if (conversation.status === "OPTED_OUT" || conversation.optedOut)
    return res
      .status(409)
      .json({ success: false, message: "Customer has opted out" });
  conversation.status = "HANDED_OFF";
  conversation.handedOffAt = new Date();
  conversation.handoffReason = String(
    req.body?.reason || "MANUAL_AGENT_TAKEOVER",
  ).slice(0, 200);
  conversation.context.pendingAction = null;
  await conversation.save();
  const text = getLocalizedReply(conversation.language, "handoff");
  await Message.create({
    conversation: conversation._id,
    sender: "AGENT",
    kind: "HANDOFF",
    text,
  });
  return res.json({
    success: true,
    message: "Conversation handed off",
    data: {
      conversation_id: String(conversation._id),
      status: conversation.status,
    },
  });
}
module.exports = {
  listConversations,
  getConversationMessages,
  getOpsMetrics,
  handoffConversation,
};