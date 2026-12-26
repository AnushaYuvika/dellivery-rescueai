const axios = require('axios');

const LLM_URL =
  process.env.LLM_BASE_URL || 'https://api.groq.com/openai/v1/chat/completions';
const LLM_MODEL = process.env.LLM_MODEL || 'llama-3.3-70b-versatile';
const LLM_TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS) || 8000;

const VALID_INTENTS = [
  'RESCHEDULE',
  'ADDRESS_UPDATE',
  'PROVIDE_LANDMARK',
  'PREPAID',
  'REFUSE',
  'OPT_OUT',
  'HUMAN_HANDOFF',
  'UNKNOWN',
];
const VALID_SLOTS = ['morning', 'afternoon', 'evening'];
const VALID_LANGUAGES = ['English', 'Hindi', 'Hinglish', 'Tamil'];

// Mask personal data before any text is sent to the LLM or written to logs.
function maskPII(text) {
  return String(text || '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[EMAIL]')
    .replace(/(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, '[PHONE]')
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[ID]');
}

function todayInIndia() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

const SYSTEM_PROMPT = `You analyse ONE customer message in a delivery-recovery chat for an Indian logistics company.
The customer writes in English, Hindi (Devanagari), Hinglish (Hindi in Latin letters) or Tamil.

Language and script rules:
- Hindi: Always identify Hindi written in Devanagari as Hindi.
- Hinglish: Identify Hindi written using Latin letters as Hinglish.
- Tamil: Identify Tamil written in Tamil script as Tamil.
- English: Identify English messages as English.
- Do not classify Hindi written in Devanagari as Hinglish.
- Preserve the customer's language when generating replies. Hindi replies must use Devanagari script. Tamil replies must use Tamil script.

Return ONLY a JSON object with these keys:
{
  "intent": one of RESCHEDULE, ADDRESS_UPDATE, PROVIDE_LANDMARK, PREPAID, REFUSE, OPT_OUT, HUMAN_HANDOFF, UNKNOWN,
  "language": one of English, Hindi, Hinglish, Tamil,
  "confirmation": "YES" if the message is just agreeing, "NO" if it is just declining, otherwise null,
  "details": {
    "date": "today" | "tomorrow" | "day after tomorrow" | "YYYY-MM-DD" | null,
    "slot": "morning" | "afternoon" | "evening" | null,
    "line1": house / street part of a NEW address, or null,
    "landmark": landmark text, or null,
    "city": city, or null,
    "pincode": 6 digit Indian pincode, or null
  }
}

Intent rules:
- RESCHEDULE: wants delivery on another day or time.
- ADDRESS_UPDATE: address is wrong or customer gives a new address.
- PROVIDE_LANDMARK: only gives a landmark or directions.
- PREPAID: wants to pay online instead of cash on delivery.
- REFUSE: does not want the order, "not ordered", cancel.
- OPT_OUT: asks to stop messages.
- HUMAN_HANDOFF: asks for a human, is abusive, threatens, or complains angrily.
- UNKNOWN: anything else, off-topic, or a plain yes/no answer.
Use today's date (given in the input) to turn weekdays like "Monday" into YYYY-MM-DD.
Never invent values. Use null when a detail is not in the message.`;

function cleanDetails(details = {}) {
  const pincode = String(details.pincode || '').match(/^[1-9]\d{5}$/)
    ? String(details.pincode)
    : null;
  const date =
    typeof details.date === 'string' &&
    /^(today|tomorrow|day after tomorrow|\d{4}-\d{2}-\d{2})$/i.test(details.date.trim())
      ? details.date.trim().toLowerCase()
      : null;
  const text = (v) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : null);
  return {
    date,
    slot: VALID_SLOTS.includes(details.slot) ? details.slot : null,
    line1: text(details.line1),
    landmark: text(details.landmark),
    city: text(details.city),
    pincode,
  };
}

// Returns null when the LLM is not configured or fails, so callers can fall back to rules.
async function analyzeMessage(message, { pendingAction = null } = {}) {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await axios.post(
      LLM_URL,
      {
        model: LLM_MODEL,
        temperature: 0,
        max_tokens: 300,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: JSON.stringify({
              today: todayInIndia(),
              pending_action: pendingAction,
              message: maskPII(message),
            }),
          },
        ],
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: LLM_TIMEOUT_MS,
      },
    );

    const raw = response.data?.choices?.[0]?.message?.content;
    const parsed = JSON.parse(raw);
    return {
      intent: VALID_INTENTS.includes(parsed.intent) ? parsed.intent : 'UNKNOWN',
      language: VALID_LANGUAGES.includes(parsed.language) ? parsed.language : null,
      confirmation: ['YES', 'NO'].includes(parsed.confirmation) ? parsed.confirmation : null,
      details: cleanDetails(parsed.details),
    };
  } catch (error) {
    console.error('LLM analysis failed, using rule-based fallback:', maskPII(error.message));
    return null;
  }
}

module.exports = { analyzeMessage, maskPII, cleanDetails };