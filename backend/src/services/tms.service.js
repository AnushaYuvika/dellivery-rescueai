const tmsClient = require('../config/tmsClient');

async function getNdrs(page = 1, perPage = 50, apiKey) {
  const response = await tmsClient.get('/v1/ndr', {
    params: {
      status: 'open',
      page: page,
      per_page: perPage
    },
    headers: apiKey
      ? { Authorization: `Bearer ${apiKey}` }
      : {}
  });

  return response.data;
}

async function getNdrByAwb(awb, apiKey) {
  const response = await tmsClient.get('/v1/ndr', {
    params: { awb },
    headers: apiKey
      ? { Authorization: `Bearer ${apiKey}` }
      : {}
  });

  return response.data;
}

async function getAllNdrs(apiKey) {
  let page = 1;
  let allNdrs = [];

  while (page !== null) {
    const response = await getNdrs(page, 50, apiKey);

    allNdrs.push(...response.data);

    page = response.next_page;
  }

  return allNdrs;
}

async function getShipmentByAwb(awb) {
  const response = await tmsClient.get(`/v1/shipments/${awb}`);

  return response.data;
}

async function checkPincodeServiceability(pincode) {
  const response = await tmsClient.get(`/v1/pincodes/${pincode}`);

  return response.data;
}

async function scheduleReattempt(awb, reattemptData) {
  const response = await tmsClient.post(
    `/v1/shipments/${awb}/reattempt`,
    reattemptData
  );

  return response.data;
}


async function updateShipmentAddress(awb, addressData) {
  const response = await tmsClient.post(
    `/v1/shipments/${awb}/address`, 
    addressData
  );

  return response.data;
}


async function updatePaymentMode(awb, paymentData) {
  const response = await tmsClient.post(
    `/v1/shipments/${awb}/payment-mode`,
    paymentData
  );

  return response.data;
}


async function initiateRTO(awb, rtoData) {
  const response = await tmsClient.post(
    `/v1/shipments/${awb}/rto`,
    rtoData
  );

  return response.data;
}

async function optOutShipment(awb) {
  const response = await tmsClient.post(
    `/v1/shipments/${awb}/opt-out`,
    {}
  );

  return response.data;
}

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
  optOutShipment
};   