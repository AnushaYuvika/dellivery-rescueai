const NDR = require('../models/ndr.model');
const { getAllNdrs } = require('./tms.service');
const { getNdrByAwb } = require('./tms.service');

async function syncNdrs(apiKey) {
  // 1. Fetch all NDR records from TMS.
  const ndrRecords = await getAllNdrs(apiKey);

  if (!ndrRecords || ndrRecords.length === 0) {
    return {
      totalFetched: 0,
      inserted: 0,
      updated: 0
    };
  }

  // 2. Convert each TMS record into our MongoDb format.
  const operations = ndrRecords.map(ndr => ({
    updateOne: {
      filter: {
        ndrId: String(ndr.ndr_id)
      },

      update: {
        $set: {
          awb: ndr.awb,
          brand: ndr.brand || null,
          reasonCode: ndr.reason_code,
          courierRemark: ndr.courier_remark || null,
          attemptNo: ndr.attempt_no || 1,
          paymentMode: ndr.payment_mode || 'COD',
          preferredLanguage: ndr.preferred_language || 'English',
          status: ndr.status || 'OPEN',
          lastSyncedAt: new Date()
        }
      },

      upsert: true
    }
  }));


  // 3. Insert new NDRs and update existing NDRs.
  const result = await NDR.bulkWrite(operations, {
    ordered: false
  });

  // 4. Return synchronization statistics.
  return {
    totalFetched: ndrRecords.length,
    inserted: result.upsertedCount,
    updated: result.modifiedCount
  };
}

async function syncNdrByAwb(awb) {
  if (!awb) {
    throw new Error('AWB is required');
  }

  // Fetch the latest NDR from TMS.
  const response = await getNdrByAwb(awb);

  // const ndr =
  //   response?.data?.ndr ||
  //   response?.data?.data ||
  //   response?.data ||
  //   response?.ndr ||
  //   response;

  const ndr = Array.isArray(response?.data)
    ? response.data[0]
    : response?.data;

  if (!ndr || typeof ndr !== 'object') {
    throw new Error('NDR not found in TMS');
  }

  const ndrId = ndr.ndr_id || ndr.id || ndr._id;

  if (!ndrId) {
    throw new Error('NDR ID is missing');
  }

  // Insert if new, update if it already exists.
  return NDR.findOneAndUpdate(
    { ndrId: String(ndrId) },
    {
      $set: {
        awb: ndr.awb || awb,
        brand: ndr.brand || null,
        reasonCode: ndr.reason_code,
        courierRemark: ndr.courier_remark || null,
        attemptNo: ndr.attempt_no || 1,
        paymentMode: ndr.payment_mode || 'COD',
        preferredLanguage:
          ndr.customer?.preferred_language || 'English',
        status: ndr.status || 'OPEN',
        lastSyncedAt: new Date()
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true
    }
  );
}


module.exports = {
  syncNdrs,
  syncNdrByAwb
}