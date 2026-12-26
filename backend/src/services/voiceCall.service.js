const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;
const publicBaseUrl = process.env.PUBLIC_BASE_URL;

let client = null;

function getTwilioClient() {
  if (!accountSid || !authToken || !fromNumber || !publicBaseUrl) {
    throw new Error('Twilio voice configuration is incomplete');
  }

  if (!client) {
    client = twilio(accountSid, authToken);
  }

  return client;
}

function getVoiceLanguage(language) {
  const languages = {
    English: {
      locale: 'en-IN',
      voice: 'Polly.Aditi',
    },
    Hindi: {
      locale: 'hi-IN',
      voice: 'Polly.Aditi',
    },
    Hinglish: {
      locale: 'hi-IN',
      voice: 'Polly.Aditi',
    },
    Tamil: {
      locale: 'ta-IN',
      voice: 'Polly.Aditi',
    },
  };

  return languages[language] || languages.English;
}

function buildVoiceUrl(path, params = {}) {
  const url = new URL(path, publicBaseUrl);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

async function initiateVoiceCall(conversation) {
  if (!conversation?._id || !conversation?.awb) {
    throw new Error('Valid conversation is required for voice call');
  }

  if (
    conversation.optedOut ||
    ['OPTED_OUT', 'RESOLVED', 'HANDED_OFF'].includes(conversation.status)
  ) {
    return {
      skipped: true,
      reason: 'Conversation is not eligible for a voice call',
    };
  }

  const phone = conversation.context?.phone;

  if (!phone) {
    throw new Error('Customer phone number is unavailable');
  }

  const voice = getVoiceLanguage(conversation.language);

  const twilioClient = getTwilioClient();

  const call = await twilioClient.calls.create({
    to: phone,
    from: fromNumber,
    url: buildVoiceUrl('/api/voice/answer', {
      conversationId: conversation._id,
    }),
    method: 'POST',
    statusCallback: buildVoiceUrl('/api/voice/status', {
      conversationId: conversation._id,
    }),
    statusCallbackMethod: 'POST',
    statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
    timeout: 25,
  });

  return {
    callSid: call.sid,
    status: call.status,
    language: voice.locale,
  };
}

function buildGatherResponse(language, conversationId) {
  const voice = getVoiceLanguage(language);

  const twiml = new twilio.twiml.VoiceResponse();

  const greeting = {
    English:
      'Hello. We are calling about your delivery. Please tell us how you would like to proceed.',
    Hindi:
      'नमस्ते। हम आपकी डिलीवरी के बारे में बात करने के लिए कॉल कर रहे हैं। कृपया बताएं कि आप क्या करना चाहते हैं।',
    Hinglish:
      'Namaste. Hum aapki delivery ke baare mein baat kar rahe hain. Kripya batayein aap kya karna chahenge.',
    Tamil:
      'வணக்கம். உங்கள் டெலிவரி குறித்து பேச அழைக்கிறோம். நீங்கள் என்ன செய்ய விரும்புகிறீர்கள் என்று சொல்லுங்கள்.',
  };

  twiml.say(
    {
      voice: voice.voice,
      language: voice.locale,
    },
    greeting[language] || greeting.English
  );

  const gather = twiml.gather({
    input: 'speech',
    action: buildVoiceUrl('/api/voice/response', {
      conversationId,
    }),
    method: 'POST',
    language: voice.locale,
    speechTimeout: 'auto',
    timeout: 7,
    actionOnEmptyResult: true,
  });

  gather.say(
    {
      voice: voice.voice,
      language: voice.locale,
    },
    language === 'Tamil'
      ? 'தயவுசெய்து உங்கள் பதிலைச் சொல்லுங்கள்.'
      : language === 'Hindi'
        ? 'कृपया अपना जवाब बताएं।'
        : 'Please tell us your response.'
  );

  twiml.redirect(
    {
      method: 'POST',
    },
    buildVoiceUrl('/api/voice/no-response', {
      conversationId,
    })
  );

  return twiml.toString();
}

function buildNoResponseResponse(language) {
  const voice = getVoiceLanguage(language);
  const twiml = new twilio.twiml.VoiceResponse();

  const messages = {
    English: 'We could not hear your response. Our team may contact you again. Thank you.',
    Hindi: 'हमें आपका जवाब सुनाई नहीं दिया। हमारी टीम आपसे दोबारा संपर्क कर सकती है। धन्यवाद।',
    Hinglish: 'Humein aapka jawab sunai nahi diya. Hamari team aapse dobara sampark kar sakti hai. Dhanyavaad.',
    Tamil: 'உங்கள் பதிலைக் கேட்க முடியவில்லை. எங்கள் குழு மீண்டும் தொடர்பு கொள்ளலாம். நன்றி.',
  };

  twiml.say(
    {
      voice: voice.voice,
      language: voice.locale,
    },
    messages[language] || messages.English
  );

  twiml.hangup();

  return twiml.toString();
}

function buildConfirmationResponse(language, message) {
  const voice = getVoiceLanguage(language);
  const twiml = new twilio.twiml.VoiceResponse();

  twiml.say(
    {
      voice: voice.voice,
      language: voice.locale,
    },
    message
  );

  twiml.hangup();

  return twiml.toString();
}

module.exports = {
  initiateVoiceCall,
  buildGatherResponse,
  buildNoResponseResponse,
  buildConfirmationResponse,
  getVoiceLanguage,
};