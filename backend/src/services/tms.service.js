const tmsClient = require('../config/tmsClient');

async function getNdrs(page = 1, perPage = 50) {
  const response = await tmsClient.get('/v1/ndr', {
    params: {
      status: 'open',
      page: page,
      per_page: perPage
    }
  });

  return response.data;
}

async function getNdrByAwb(awb) {
  const response = await tmsClient.get('/v1/ndr', {
    params: {
      awb
    }
  });

  return response.data;
}

async function getAllNdrs() {
  let page = 1;
  let allNdrs = [];

  while (page !== null) {
    const response = await getNdrs(page);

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


module.exports = {
  getNdrs,
  getNdrByAwb,
  getAllNdrs,
  getShipmentByAwb,
  checkPincodeServiceability
};   