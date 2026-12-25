const { createConversation } = require("../services/conversation.service");
const {
  processEvalMessage,
  setConversationApiKey,
} = require("../services/evalConversation.service");


async function startEvaluationConversation(req, res) {
  try {

    const { awb, tms_api_key: apiKey } = req.body || {};

    if (
      typeof awb !== "string" ||
      !awb.trim() ||
      typeof apiKey !== "string" ||
      !apiKey.trim()
    ) {
      return res
        .status(400)
        .json({ success: false, message: "AWB and TMS API key are required" });
    }

    const result = await createConversation(awb.trim(), apiKey.trim());

    setConversationApiKey(result.conversation_id, apiKey.trim());

    return res.status(201).json(result);
  } catch (error) {

    console.error(
      "Start evaluation conversation failed:",
      error.response?.status || error.message,
    );

    return res
      .status(error.response ? 502 : 500)
      .json({
        success: false,
        message: "Could not start evaluation conversation",
      });
  }
}


async function sendEvaluationMessage(req, res) {
  try {
    const { text } = req.body || {};

    if (typeof text !== "string" || !text.trim())

      return res
        .status(400)
        .json({ success: false, message: "Customer message is required" });

    const result = await processEvalMessage(req.params.id, text);

    return res.status(200).json(result);
  } catch (error) {

    console.error(
      "Evaluation message failed:",
      error.response?.status || error.message,
    );

    return res
      .status(error.response ? 502 : 500)
      .json({ success: false, message: "Could not process customer message" });
  }
}



module.exports = { startEvaluationConversation, sendEvaluationMessage };
