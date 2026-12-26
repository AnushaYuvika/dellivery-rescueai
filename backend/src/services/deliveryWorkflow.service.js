const { detectIntent } = require('./intentDetection.service');
const { extractDeliveryDetails } = require('./messageExtraction.service');
const { analyzeMessage } = require('./llm.service');
const { updateConversationContext } = require('./conversationContext.service');

const {
  getLocalizedReply
} = require('./responseLanguage.service');

const {
  scheduleReattempt,
  checkPincodeServiceability,
  updateShipmentAddress,
  updatePaymentMode,
  initiateRTO,
  optOutShipment
} = require('./tms.service');

const {
  getIndiaDate,
  validateDeliveryDate
} = require('../utils/deliveryDate.util');

const Conversation = require('../models/conversation.model');


// -----------------------------------------
// 1. HELPER FUNCTIONS
// -----------------------------------------

function normalizeMessage(message) {
  return String(message || '').trim().toLowerCase();
}

function getReply(conversation, key) {
  return getLocalizedReply(conversation.language, key);
}

function isAffirmative(message) {
  return [
    'yes', 'yes please', 'confirm', 'confirmed',
    'i confirm', 'haan', 'haan ji', 'han', 'ha',
    'ji haan', 'kar do', 'हाँ', 'हां', 'जी हाँ', 'ஆமாம்', 'ஆம்', 'சரி'
  ].includes(normalizeMessage(message));
}

function isNegative(message) {
  return [
    'no', 'no thanks', 'dont', "don't",
    'not now', 'no please', 'nahi',
    'nahi chahiye', 'mat karo', 'नहीं', 'नही', 'मत करो', 'வேண்டாம்', 'இல்லை'
  ].includes(normalizeMessage(message));
}


// -----------------------------------------
// 2. DATE HELPERS
// -----------------------------------------

function addDays(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  date.setUTCDate(date.getUTCDate() + days);

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0')
  ].join('-');
}

function getRequestedDeliveryDate(dateText) {
  if (!dateText) return null;

  const text = String(dateText).trim().toLowerCase();
  const today = getIndiaDate();

  if (['today', 'आज', 'இன்று'].includes(text)) {
    return today;
  }

  if (['tomorrow', 'kal', 'कल', 'நாளை'].includes(text)) {
    return addDays(today, 1);
  }

  if (['day after tomorrow', 'परसों', 'நாளை மறுநாள்'].includes(text)) {
    return addDays(today, 2);
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  return null;
}


// -----------------------------------------
// 3. SERVICEABILITY HELPER
// -----------------------------------------

function getServiceabilityStatus(response) {
  const data = response?.data || response;

  const candidates = [
    data?.serviceable,
    data?.is_serviceable,
    data?.available,
    data?.serviceability?.serviceable
  ];

  return candidates.find(
    value => typeof value === 'boolean'
  ) ?? null;
}


// -----------------------------------------
// 4. MAIN WORKFLOW
// -----------------------------------------

async function processDeliveryMessage(conversation, message, apiKey) {

  const awb = conversation.awb;

  const normalizedMessage = normalizeMessage(message);

  // Rule-based detection is the safe fallback; the LLM refines it when available.
  const detected = detectIntent(message);
  let intent = typeof detected === 'string' ? detected : detected.intent;
  const regexDetails = extractDeliveryDetails(message);
  let extractedDetails = regexDetails;
  let ai = null;

  // STOP / opt-out is always handled deterministically, never by the model.
  if (intent !== 'OPT_OUT') {
    ai = await analyzeMessage(message, {
      pendingAction: (conversation.context || {}).pendingAction || null
    });
    if (ai) {
      if (ai.intent && ai.intent !== 'UNKNOWN') intent = ai.intent;
      extractedDetails = {
        date: ai.details.date || regexDetails.date,
        slot: ai.details.slot || regexDetails.slot,
        line1: ai.details.line1 || regexDetails.line1,
        landmark: ai.details.landmark || regexDetails.landmark,
        city: ai.details.city || regexDetails.city,
        pincode: regexDetails.pincode || ai.details.pincode
      };
      // Reply in the language the customer is actually writing in.
      if (ai.language && ai.language !== conversation.language) {
        conversation.language = ai.language;
      }
    }
  }

  // Treat short replies (e.g. 'morning' or a pincode) as continuation
  // of the active collection step instead of asking the customer to repeat.
  const existingContext = conversation.context || {};
  if (intent === 'UNKNOWN' && existingContext.date && !existingContext.slot && extractedDetails.slot) {
    intent = 'RESCHEDULE';
  }
  if (intent === 'UNKNOWN' && (existingContext.line1 || existingContext.pincode || existingContext.landmark) &&
      (extractedDetails.line1 || extractedDetails.pincode || extractedDetails.landmark || extractedDetails.city)) {
    intent = 'ADDRESS_UPDATE';
  }
  if (intent === 'UNKNOWN' && existingContext.pendingAction === 'RTO_CONFIRMATION') {
    // The confirmation branch below will decide YES/NO/unclear.
    intent = 'RTO_CONFIRMATION';
  }

  if (!conversation.context) {
    conversation.context = {};
  }


  // ---------------------------------------
  // A. OPT OUT
  // ---------------------------------------

  if (
    intent === 'OPT_OUT' ||
    ['stop', 'unsubscribe', 'opt out'].includes(normalizedMessage)
  ) {

    await optOutShipment(
      awb,
      apiKey,
      `optout-${conversation._id}`
    );

    conversation.status = 'OPTED_OUT';
    conversation.optedOut = true;
    conversation.resolution = 'CUSTOMER_OPTED_OUT';

    conversation.context.pendingAction = null;

    await conversation.save();

    return {
      success: true,
      action: 'OPTED_OUT',
      reply: getReply(conversation, 'optedOut')
    };
  }


  // ---------------------------------------
  // B. HUMAN HANDOFF
  // ---------------------------------------

  if (intent === 'HUMAN_HANDOFF') {
    conversation.status = 'HANDED_OFF';
    conversation.handedOffAt = new Date();
    conversation.handoffReason = 'CUSTOMER_REQUEST_OR_ESCALATION';
    conversation.context.pendingAction = null;
    await conversation.save();
    return { success: true, action: 'HANDED_OFF', reply: getReply(conversation, 'handoff') };
  }


  // ---------------------------------------
  // B. RTO CONFIRMATION
  // ---------------------------------------

  if (conversation.context.pendingAction === 'RTO_CONFIRMATION') {

    if (isAffirmative(message) || ai?.confirmation === 'YES') {

      await initiateRTO(
        awb,
        { reason: 'CUSTOMER_REFUSED' },
        apiKey,
        `rto-${conversation._id}`
      );

      conversation.status = 'RESOLVED';
      conversation.resolution = 'CUSTOMER_REFUSED';
      conversation.context.pendingAction = null;

      await conversation.save();

      return {
        success: true,
        action: 'RTO_INITIATED',
        reply: getReply(conversation, 'rtoConfirmed')
      };
    }

    if (isNegative(message) || ai?.confirmation === 'NO') {

      conversation.context.pendingAction = null;

      await conversation.save();

      return {
        success: true,
        action: 'RTO_CANCELLED',
        reply: getReply(conversation, 'rtoCancelled')
      };
    }

    return {
      success: true,
      action: 'CONFIRMATION_REQUIRED',
      reply: getReply(conversation, 'askRtoConfirmation')
    };
  }


  // ---------------------------------------
  // C. UNKNOWN INTENT
  // ---------------------------------------

  if (intent === 'UNKNOWN') {

    return {
      success: true,
      action: 'CLARIFICATION_REQUIRED',
      reply: getReply(conversation, 'clarification')
    };
  }


  // ---------------------------------------
  // D. RESCHEDULE
  // ---------------------------------------

  if (intent === 'RESCHEDULE') {

    await updateConversationContext(
      conversation._id,
      extractedDetails
    );

    const latestConversation = await Conversation.findById(
      conversation._id
    );

    if (!latestConversation) {
      throw new Error('Conversation not found');
    }

    const context = latestConversation.context || {};

    if (!context.date) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askDate')
      };
    }

    if (!context.slot) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askSlot')
      };
    }

    const formattedDate = getRequestedDeliveryDate(context.date);

    if (!formattedDate) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askDate')
      };
    }

    const validation = validateDeliveryDate(formattedDate);

    if (!validation.valid) {

      const validationMessages = {
        PAST_DATE: getReply(conversation, 'datePast'),
        DATE_OUT_OF_RANGE: getReply(conversation, 'dateRange'),
        SUNDAY_NOT_ALLOWED: getReply(conversation, 'dateSunday'),
        INVALID_DATE: getReply(conversation, 'dateInvalid'),
        INVALID_DATE_FORMAT: getReply(conversation, 'dateInvalid')
      };

      return {
        success: false,
        action: 'INVALID_DELIVERY_DATE',
        reason: validation.reason,
        reply: validationMessages[validation.reason]
          || getReply(conversation, 'askDate')
      };
    }

    if (!['morning', 'afternoon', 'evening'].includes(context.slot)) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askSlot')
      };
    }

    await scheduleReattempt(
      awb,
      {
        date: formattedDate,
        slot: context.slot,
        note: 'Customer requested delivery reschedule'
      },
      apiKey,
      `reattempt-${conversation._id}-${formattedDate}-${context.slot}`
    );

    conversation.status = 'RESOLVED';
    conversation.resolution = 'DELIVERY_RESCHEDULED';

    await conversation.save();

    return {
      success: true,
      action: 'REATTEMPT_SCHEDULED',
      reply: getReply(conversation, 'rescheduled')
    };
  }


  // ---------------------------------------
  // E. ADDRESS UPDATE / LANDMARK
  // ---------------------------------------

  if (
    intent === 'ADDRESS_UPDATE' ||
    intent === 'PROVIDE_LANDMARK'
  ) {

    await updateConversationContext(
      conversation._id,
      extractedDetails
    );

    const latestConversation = await Conversation.findById(
      conversation._id
    );

    if (!latestConversation) {
      throw new Error('Conversation not found');
    }

    const context = latestConversation.context || {};

    if (!context.line1) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askAddress')
      };
    }

    if (!context.pincode) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askPincode')
      };
    }

    if (!/^\d{6}$/.test(context.pincode)) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askPincode')
      };
    }

    if (!context.landmark) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askLandmark')
      };
    }

    if (!context.city) {
      return {
        success: true,
        action: 'CLARIFICATION_REQUIRED',
        reply: getReply(conversation, 'askAddress')
      };
    }

    const serviceabilityResponse = await checkPincodeServiceability(
      context.pincode,
      apiKey
    );

    const serviceable = getServiceabilityStatus(
      serviceabilityResponse
    );

    if (serviceable === null) {
      return {
        success: false,
        action: 'SERVICEABILITY_CHECK_FAILED',
        reply: getReply(conversation, 'serviceabilityFailed')
      };
    }

    if (!serviceable) {
      return {
        success: false,
        action: 'PINCODE_NOT_SERVICEABLE',
        reply: getReply(conversation, 'unserviceable')
      };
    }

    await updateShipmentAddress(
      awb,
      {
        line1: context.line1,
        landmark: context.landmark,
        city: context.city,
        pincode: context.pincode
      },
      apiKey,
      `address-${conversation._id}-${context.pincode}`
    );

    conversation.status = 'RESOLVED';
    conversation.resolution = 'ADDRESS_UPDATED';

    await conversation.save();

    return {
      success: true,
      action: 'ADDRESS_UPDATED',
      reply: getReply(conversation, 'addressUpdated')
    };
  }


  // ---------------------------------------
  // F. PREPAID
  // ---------------------------------------

  if (intent === 'PREPAID') {

    const paymentResponse = await updatePaymentMode(
      awb,
      { mode: 'prepaid' },
      apiKey,
      `payment-${conversation._id}`
    );

    const paymentData = paymentResponse?.data || paymentResponse;

    if (!paymentData?.payment_link) {
      return {
        success: false,
        action: 'PAYMENT_LINK_UNAVAILABLE',
        reply: getReply(conversation, 'paymentUnavailable')
      };
    }

    return {
      success: true,
      action: 'PAYMENT_LINK_GENERATED',
      reply: `${getReply(conversation, 'paymentLink')} ${paymentData.payment_link}`
    };
  }


  // ---------------------------------------
  // G. REFUSAL
  // ---------------------------------------

  if (intent === 'REFUSE') {

    conversation.context.pendingAction = 'RTO_CONFIRMATION';

    await conversation.save();

    return {
      success: true,
      action: 'RTO_CONFIRMATION_REQUIRED',
      reply: getReply(conversation, 'askRtoConfirmation')
    };
  }


  // ---------------------------------------
  // H. FALLBACK
  // ---------------------------------------

  return {
    success: true,
    action: 'CLARIFICATION_REQUIRED',
    reply: getReply(conversation, 'clarification')
  };
}


module.exports = {
  processDeliveryMessage,
  getRequestedDeliveryDate,
  getServiceabilityStatus
};