const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const { getLocalizedReply } = require("./responseLanguage.service");

const REMINDER_AFTER_MS =
  Number(process.env.REMINDER_AFTER_MS) || 30 * 60 * 1000;
const REMINDER_SCAN_MS = Number(process.env.REMINDER_SCAN_MS) || 60 * 1000;
let timer = null;
let running = false;

async function runReminderScan() {
  if (running) return { skipped: true };
  running = true;
  try {
    const cutoff = new Date(Date.now() - REMINDER_AFTER_MS);
    const conversations = await Conversation.find({
      status: "ACTIVE",
      optedOut: false,
      reminderSentAt: null,
      lastMessageAt: { $lte: cutoff },
    }).limit(100);
    let remindersCreated = 0;
    for (const conversation of conversations) {
      // Atomic claim prevents two workers in this process/cluster from
      // creating the same reminder concurrently.
      const claimed = await Conversation.findOneAndUpdate(
        {
          _id: conversation._id,
          status: "ACTIVE",
          optedOut: false,
          reminderSentAt: null,
          lastMessageAt: { $lte: cutoff },
        },
        { $set: { reminderSentAt: new Date() } },
        { new: true },
      );
      if (!claimed) continue;
      try {
        await Message.create({
          conversation: claimed._id,
          sender: "AGENT",
          kind: "REMINDER",
          text: getLocalizedReply(claimed.language, "reminder"),
        });
        remindersCreated += 1;
      } catch (error) {
        await Conversation.updateOne(
          { _id: claimed._id },
          { $set: { reminderSentAt: null } },
        );
        throw error;
      }
    }
    if (remindersCreated)
      console.log(`Reminder messages queued: ${remindersCreated}`);
    return { remindersCreated };
  } catch (error) {
    console.error("Reminder scan failed:", error.message);
    return { error: error.message };
  } finally {
    running = false;
  }
}

function startReminderScheduler() {
  if (timer) return;
  runReminderScan();
  timer = setInterval(runReminderScan, REMINDER_SCAN_MS);
  timer.unref?.();
}

function stopReminderScheduler() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = {
  runReminderScan,
  startReminderScheduler,
  stopReminderScheduler,
};
