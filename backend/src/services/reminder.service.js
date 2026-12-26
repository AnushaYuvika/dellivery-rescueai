const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const { getLocalizedReply } = require("./responseLanguage.service");
const { initiateVoiceCall } = require("./voiceCall.service");

const REMINDER_AFTER_MS =
  Number(process.env.REMINDER_AFTER_MS) || 30 * 60 * 1000;

const REMINDER_SCAN_MS =
  Number(process.env.REMINDER_SCAN_MS) || 60 * 1000;

const VOICE_CALL_DELAY_MS =
  (Number(process.env.VOICE_CALL_DELAY_MINUTES) || 10) * 60 * 1000;

const VOICE_CALL_ENABLED =
  process.env.VOICE_CALL_ENABLED === "true";

let timer = null;
let running = false;

async function createReminders() {
  const cutoff = new Date(Date.now() - REMINDER_AFTER_MS);

  const conversations = await Conversation.find({
    status: "ACTIVE",
    optedOut: false,
    reminderSentAt: null,
    lastMessageAt: { $lte: cutoff },
  }).limit(100);

  let remindersCreated = 0;

  for (const conversation of conversations) {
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

      remindersCreated++;
    } catch (error) {
      await Conversation.updateOne(
        { _id: claimed._id },
        { $set: { reminderSentAt: null } },
      );

      throw error;
    }
  }

  return remindersCreated;
}

async function processPendingVoiceCalls() {
  if (!VOICE_CALL_ENABLED) return 0;

  const cutoff = new Date(Date.now() - VOICE_CALL_DELAY_MS);

  const conversations = await Conversation.find({
    status: "ACTIVE",
    optedOut: false,
    reminderSentAt: { $ne: null, $lte: cutoff },
    voiceCallAttemptedAt: null,
  }).limit(20);

  let callsStarted = 0;

  for (const conversation of conversations) {
    const claimed = await Conversation.findOneAndUpdate(
      {
        _id: conversation._id,
        status: "ACTIVE",
        optedOut: false,
        reminderSentAt: { $ne: null, $lte: cutoff },
        voiceCallAttemptedAt: null,
      },
      {
        $set: {
          voiceCallAttemptedAt: new Date(),
          voiceCallStatus: "queued",
        },
      },
      { new: true },
    );

    if (!claimed) continue;

    try {
      const result = await initiateVoiceCall(claimed);

      if (result.skipped) {
        await Conversation.updateOne(
          { _id: claimed._id },
          {
            $set: {
              voiceCallStatus: "canceled",
            },
          },
        );

        continue;
      }

      await Conversation.updateOne(
        { _id: claimed._id },
        {
          $set: {
            voiceCallSid: result.callSid,
            voiceCallStatus: result.status || "queued",
            voiceCallUpdatedAt: new Date(),
          },
        },
      );

      callsStarted++;
      console.log(`Voice call initiated for conversation ${claimed._id}`);
    } catch (error) {
      await Conversation.updateOne(
        { _id: claimed._id },
        {
          $set: {
            voiceCallStatus: "failed",
            voiceCallUpdatedAt: new Date(),
          },
        },
      );

      console.error(
        `Voice call failed for conversation ${claimed._id}:`,
        error.message,
      );
    }
  }

  return callsStarted;
}

async function runReminderScan() {
  if (running) return { skipped: true };

  running = true;

  try {
    const remindersCreated = await createReminders();
    const callsStarted = await processPendingVoiceCalls();

    if (remindersCreated) {
      console.log(`Reminder messages queued: ${remindersCreated}`);
    }

    if (callsStarted) {
      console.log(`Outbound voice calls initiated: ${callsStarted}`);
    }

    return {
      remindersCreated,
      callsStarted,
    };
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