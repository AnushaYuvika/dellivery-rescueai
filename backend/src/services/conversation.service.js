const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');
const { getNdrByAwb } = require('./tms.service');

// Keep the opening message in the customer's preferred language.
function getOpeningMessage(language, awb) {
  const normalizedLanguage = (language || 'English').toLowerCase();

  const messages = {
    english: `Hi! I'm Dellivery's delivery assistant. I'm contacting you about your shipment ${awb}. We noticed a delivery issue. Can I help you resolve it?`,

    hinglish: `Hi! Main Dellivery ka delivery assistant hoon. Aapki shipment ${awb} ke delivery mein ek issue aaya hai. Kya main ise resolve karne mein aapki help kar sakta hoon?`,

    hindi: `नमस्ते! मैं Dellivery का डिलीवरी असिस्टेंट हूँ। आपकी शिपमेंट ${awb} की डिलीवरी में एक समस्या आई है। क्या मैं इसे हल करने में आपकी मदद कर सकता हूँ?`,

    tamil: `வணக்கம்! நான் Dellivery டெலிவரி உதவியாளர். உங்கள் ஷிப்மென்ட் ${awb} டெலிவரியில் ஒரு சிக்கல் ஏற்பட்டுள்ளது. அதைத் தீர்க்க நான் உதவலாமா?`
  };

  return messages[normalizedLanguage] || messages.english;
}

async function createConversation(awb, apiKey) {
  // 1. Validate the required input.
  if (!awb) {
    throw new Error('AWB is required');
  }

  if (!apiKey) {
    throw new Error('TMS API key is required');
  }

  // 2. Fetch the actual NDR details from TMS.
  const response = await getNdrByAwb(awb, apiKey);

  // Handle the possible response wrappers from the TMS API.
  const ndr = 
    response?.data?.ndr ||
    response?.data?.data ||
    response?.data || 
    response?.ndr ||
    response;

  if (!ndr || typeof ndr !== 'object') {
    throw new Error('NDR details not found');
  }

  const ndrId = ndr.ndr_id || ndr.id || ndr._id;

  if (!ndrId) {
    throw new Error('NDR ID is missing from TMS response');
  }

  const language = ndr.preferred_language || ndr.language || 'English';

  // 3. Create the conversation
  const conversation = await Conversation.create({
    awb: ndr.awb || awb,
    ndrId: String(ndrId),
    language
  });

  try {
    // 4. Generate the agent's opening message.
    const openingText = getOpeningMessage(language, awb);

    // 5. Save the opening message in MongoDB.
    await Message.create({
      conversation: conversation._id,
      sender: 'AGENT',
      text: openingText
    });

    //6. Return the format expected by the evaluating API.
    return {
      conversation_id: conversation._id,
      message: [
        {
          text: openingText
        }
      ]
    };
  } catch (error) {
    // Avoid leaving an empty conversation if message creation fails.
    await Conversation.findByIdAndDelete(conversation._id);
    throw error;
  }
}


module.exports = {
  createConversation
}