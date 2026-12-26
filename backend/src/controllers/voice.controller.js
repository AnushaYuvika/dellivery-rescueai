const Conversation = require('../models/conversation.model');
const {
  buildGatherResponse,
  buildNoResponseResponse,
  buildConfirmationResponse,
} = require('../services/voiceCall.service');

const {
  processEvalMessage,
} = require('../services/evalConversation.service');

const twilio = require('twilio');

function sendTwiml(res, xml) {
  return res
    .status(200)
    .type('text/xml')
    .send(xml);
}

function getLanguageMessage(language, key) {
  const messages = {
    English: {
      notFound: 'Sorry, we could not find your delivery conversation. Goodbye.',
      error: 'We are unable to process your response right now. Our team will contact you. Goodbye.',
      confirmation: 'Thank you. Your response has been recorded. Goodbye.',
    },
    Hindi: {
      notFound: 'क्षमा करें, हमें आपकी डिलीवरी की जानकारी नहीं मिली। धन्यवाद।',
      error: 'अभी आपका जवाब दर्ज नहीं हो पाया। हमारी टीम आपसे संपर्क करेगी। धन्यवाद।',
      confirmation: 'धन्यवाद। आपका जवाब दर्ज कर लिया गया है।',
    },
    Hinglish: {
      notFound: 'Sorry, humein aapki delivery conversation nahi mili. Dhanyavaad.',
      error: 'Abhi aapka jawab process nahi ho paya. Hamari team aapse contact karegi. Dhanyavaad.',
      confirmation: 'Dhanyavaad. Aapka jawab record kar liya gaya hai.',
    },
    Tamil: {
      notFound: 'மன்னிக்கவும். உங்கள் டெலிவரி விவரங்களைக் கண்டுபிடிக்க முடியவில்லை. நன்றி.',
      error: 'உங்கள் பதிலை இப்போது பதிவு செய்ய முடியவில்லை. எங்கள் குழு உங்களைத் தொடர்பு கொள்ளும்.',
      confirmation: 'நன்றி. உங்கள் பதில் பதிவு செய்யப்பட்டது.',
    },
  };

  return (messages[language] || messages.English)[key];
}

async function answerCall(req, res) {
  try {
    const { conversationId } = req.query;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return sendTwiml(
        res,
        buildConfirmationResponse(
          'English',
          getLanguageMessage('English', 'notFound')
        )
      );
    }

    if (
      conversation.optedOut ||
      ['OPTED_OUT', 'RESOLVED', 'HANDED_OFF'].includes(conversation.status)
    ) {
      return sendTwiml(
        res,
        buildConfirmationResponse(
          conversation.language,
          getLanguageMessage(conversation.language, 'confirmation')
        )
      );
    }

    return sendTwiml(
      res,
      buildGatherResponse(conversation.language, conversationId)
    );
  } catch (error) {
    console.error('Voice answer error:', error.message);

    return sendTwiml(
      res,
      buildConfirmationResponse(
        'English',
        getLanguageMessage('English', 'error')
      )
    );
  }
}

async function handleVoiceResponse(req, res) {
  try {
    const { conversationId } = req.query;
    const speech = String(req.body?.SpeechResult || '').trim();

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return sendTwiml(
        res,
        buildConfirmationResponse(
          'English',
          getLanguageMessage('English', 'notFound')
        )
      );
    }

    if (
      conversation.optedOut ||
      ['OPTED_OUT', 'RESOLVED', 'HANDED_OFF'].includes(conversation.status)
    ) {
      return sendTwiml(
        res,
        buildConfirmationResponse(
          conversation.language,
          getLanguageMessage(conversation.language, 'confirmation')
        )
      );
    }

    if (!speech) {
      return sendTwiml(
        res,
        buildNoResponseResponse(conversation.language)
      );
    }

    const result = await processEvalMessage(
      conversationId,
      speech
    );

    const reply = result?.messages?.at(-1)?.text;

    return sendTwiml(
      res,
      buildConfirmationResponse(
        conversation.language,
        reply || getLanguageMessage(conversation.language, 'confirmation')
      )
    );
  } catch (error) {
    console.error('Voice response error:', error.message);

    return sendTwiml(
      res,
      buildConfirmationResponse(
        'English',
        getLanguageMessage('English', 'error')
      )
    );
  }
}

async function handleNoResponse(req, res) {
  try {
    const conversation = await Conversation.findById(
      req.query.conversationId
    );

    const language = conversation?.language || 'English';

    return sendTwiml(
      res,
      buildNoResponseResponse(language)
    );
  } catch (error) {
    console.error('Voice no-response error:', error.message);

    return sendTwiml(
      res,
      buildNoResponseResponse('English')
    );
  }
}

async function handleCallStatus(req, res) {
  try {
    const { conversationId } = req.query;
    const { CallSid, CallStatus, CallDuration } = req.body;

    if (conversationId) {
      await Conversation.findByIdAndUpdate(conversationId, {
        $set: {
          voiceCallSid: CallSid || null,
          voiceCallStatus: CallStatus || 'unknown',
          voiceCallDuration: Number(CallDuration) || 0,
          voiceCallUpdatedAt: new Date(),
        },
      });
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error('Voice status callback error:', error.message);
    return res.sendStatus(500);
  }
}

module.exports = {
  answerCall,
  handleVoiceResponse,
  handleNoResponse,
  handleCallStatus,
};