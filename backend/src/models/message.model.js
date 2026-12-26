const mongoose = require("mongoose");
const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    sender: {
      type: String,
      enum: ["CUSTOMER", "AGENT", "SYSTEM"],
      required: true,
    },
    text: { 
      type: String, 
      required: true, 
      trim: true 
    },
    kind: {
      type: String,
      enum: ["MESSAGE", "REMINDER", "HANDOFF"],
      default: "MESSAGE",
    },
  },
  { timestamps: true },
);
messageSchema.index({ conversation: 1, createdAt: 1 });
module.exports = mongoose.model("Message", messageSchema);
