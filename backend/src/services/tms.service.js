
const tmsClient = require('../config/tmsClient');


// -----------------------------------------
// HELPER: REQUEST CONFIGURATION
// -----------------------------------------

function getRequestConfig(apiKey, idempotencyKey) {
  const config = {};

  if (apiKey) {
    config.apiKey = apiKey;
  }

  if (idempotencyKey) {
    config.headers = {
      'Idempotency-Key': idempotencyKey
    };
  }

  return config;
}


// -----------------------------------------
// GET ALL NDRs
// -----------------------------------------

async function getNdrs(page = 1, perPage = 50, apiKey) {

  const response = await tmsClient.get('/v1/ndr', {
    params: {
      status: 'open',
      page,
      per_page: perPage
    },
    ...getRequestConfig(apiKey)
  });

  return response.data;
}


// -----------------------------------------
// GET NDR BY AWB
// -----------------------------------------

async function getNdrByAwb(awb, apiKey) {

  const response = await tmsClient.get('/v1/ndr', {
    params: { awb },
    ...getRequestConfig(apiKey)
  });

  return response.data;
}


// -----------------------------------------
// GET ALL NDRs WITH PAGINATION
// -----------------------------------------

async function getAllNdrs(apiKey) {

  let page = 1;
  let allNdrs = [];

  while (page !== null) {

    const response = await getNdrs(page, 50, apiKey);

    const records = Array.isArray(response?.data) ? response.data : (Array.isArray(response?.ndr) ? response.ndr : []);
    allNdrs.push(...records);
    const nextPage = response?.next_page ?? response?.pagination?.next_page ?? null;
    page = nextPage === null || nextPage === undefined || nextPage === false ? null : Number(nextPage);
    if (page !== null && (!Number.isInteger(page) || page <= 0)) throw new Error('Invalid next_page value from TMS');
    if (allNdrs.length > 100000) throw new Error('NDR pagination safety limit exceeded');
  }

  return allNdrs;
}


// -----------------------------------------
// GET SHIPMENT DETAILS
// -----------------------------------------

async function getShipmentByAwb(awb, apiKey) {

  const response = await tmsClient.get(
    `/v1/shipments/${encodeURIComponent(awb)}`,
    getRequestConfig(apiKey)
  );

  return response.data;
}


// -----------------------------------------
// CHECK PINCODE SERVICEABILITY
// -----------------------------------------

async function checkPincodeServiceability(pincode, apiKey) {

  const response = await tmsClient.get(
    `/v1/pincodes/${encodeURIComponent(pincode)}`,
    getRequestConfig(apiKey)
  );

  return response.data;
}


// -----------------------------------------
// SCHEDULE DELIVERY REATTEMPT
// -----------------------------------------

async function scheduleReattempt(
  awb,
  reattemptData,
  apiKey,
  idempotencyKey
) {

  const response = await tmsClient.post(
    `/v1/shipments/${encodeURIComponent(awb)}/reattempt`,
    {
      date: reattemptData.date,
      slot: reattemptData.slot,
      note: reattemptData.note
    },
    getRequestConfig(apiKey, idempotencyKey)
  );

  return response.data;
}


// -----------------------------------------
// UPDATE SHIPMENT ADDRESS
// -----------------------------------------

async function updateShipmentAddress(
  awb,
  addressData,
  apiKey,
  idempotencyKey
) {

  const response = await tmsClient.post(
    `/v1/shipments/${encodeURIComponent(awb)}/address`,
    {
      line1: addressData.line1,
      landmark: addressData.landmark,
      city: addressData.city,
      pincode: addressData.pincode
    },
    getRequestConfig(apiKey, idempotencyKey)
  );

  return response.data;
}


// -----------------------------------------
// UPDATE PAYMENT MODE
// -----------------------------------------

async function updatePaymentMode(
  awb,
  paymentData,
  apiKey,
  idempotencyKey
) {

  const response = await tmsClient.post(
    `/v1/shipments/${encodeURIComponent(awb)}/payment-mode`,
    {
      mode: paymentData.mode
    },
    getRequestConfig(apiKey, idempotencyKey)
  );

  return response.data;
}


// -----------------------------------------
// INITIATE RTO
// -----------------------------------------

async function initiateRTO(
  awb,
  rtoData,
  apiKey,
  idempotencyKey
) {

  const response = await tmsClient.post(
    `/v1/shipments/${encodeURIComponent(awb)}/rto`,
    {
      reason: rtoData.reason
    },
    getRequestConfig(apiKey, idempotencyKey)
  );

  return response.data;
}


// -----------------------------------------
// OPT OUT SHIPMENT
// -----------------------------------------

async function optOutShipment(
  awb,
  apiKey,
  idempotencyKey
) {

  const response = await tmsClient.post(
    `/v1/shipments/${encodeURIComponent(awb)}/opt-out`,
    {},
    getRequestConfig(apiKey, idempotencyKey)
  );

  return response.data;
}


// -----------------------------------------
// REGISTER WEBHOOK
// -----------------------------------------

async function registerWebhook(url, apiKey) {

  if (!url || !url.startsWith('https://')) {
    throw new Error('A valid public HTTPS webhook URL is required');
  }

  const response = await tmsClient.post(
    '/v1/webhooks',
    { url },
    getRequestConfig(
      apiKey,
      `webhook-registration-${url}`
    )
  );

  return response.data;
}


// -----------------------------------------
// EXPORT SERVICES
// -----------------------------------------

module.exports = {
  getNdrs,
  getNdrByAwb,
  getAllNdrs,
  getShipmentByAwb,
  checkPincodeServiceability,
  scheduleReattempt,
  updateShipmentAddress,
  updatePaymentMode,
  initiateRTO,
  optOutShipment,
  registerWebhook
};
