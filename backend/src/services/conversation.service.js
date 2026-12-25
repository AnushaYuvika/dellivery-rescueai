const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const { getNdrByAwb } = require("./tms.service");

function unwrapNdr(response) {
  const candidates = [response?.data, response?.ndr, response];
  for (const candidate of candidates) {
    if (Array.isArray(candidate) && candidate.length) return candidate[0];
    if (
      candidate &&
      typeof candidate === "object" &&
      (candidate.ndr_id || candidate.id || candidate._id)
    )
      return candidate;
    if (candidate?.ndr && typeof candidate.ndr === "object")
      return candidate.ndr;
  }
  return null;
}

function normalizeLanguage(value) {
  const language = String(value || "English")
    .trim()
    .toLowerCase();
  if (language === "hinglish") return "Hinglish";
  if (language === "hindi") return "Hindi";
  if (language === "tamil") return "Tamil";
  return "English";
}

function getOpeningMessage(language, awb) {
  const messages = {
    English: `Hi! I'm Dellivery's delivery assistant. I'm contacting you about shipment ${awb} because a delivery attempt needs your help. How can I assist?`,
    Hinglish: `Hi! Main Dellivery ka delivery assistant hoon. Shipment ${awb} ki delivery mein issue aaya hai. Main aapki kaise help kar sakta hoon?`,
    Hindi: `नमस्ते! मैं Dellivery का डिलीवरी असिस्टेंट हूँ। शिपमेंट ${awb} की डिलीवरी में समस्या आई है। मैं आपकी कैसे मदद कर सकता हूँ?`,
    Tamil: `வணக்கம்! நான் Dellivery டெலிவரி உதவியாளர். ${awb} என்ற உங்கள் ஷிப்மென்ட் டெலிவரியில் சிக்கல் ஏற்பட்டுள்ளது. நான் எவ்வாறு உதவலாம்?`,
  };
  return messages[language] || messages.English;
}

async function createConversation(awb, apiKey) {
  if (!awb || !apiKey) throw new Error("AWB and TMS API key are required");
  const response = await getNdrByAwb(awb, apiKey);
  const ndr = unwrapNdr(response);
  if (!ndr) throw new Error("NDR details not found");
  const ndrId = ndr.ndr_id || ndr.id || ndr._id;
  if (!ndrId) throw new Error("NDR ID is missing from TMS response");

  const language = normalizeLanguage(
    ndr.preferred_language || ndr.customer?.preferred_language,
  );
  const conversation = await Conversation.create({
    awb: ndr.awb || awb,
    ndrId: String(ndrId),
    language,
  });
  try {
    const openingText = getOpeningMessage(language, awb);
    await Message.create({
      conversation: conversation._id,
      sender: "AGENT",
      text: openingText,
    });
    return {
      conversation_id: String(conversation._id),
      messages: [{ text: openingText }],
    };
  } catch (error) {
    await Conversation.findByIdAndDelete(conversation._id);
    throw error;
  }
}
module.exports = { createConversation, normalizeLanguage, unwrapNdr };
