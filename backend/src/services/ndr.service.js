const NDR = require("../models/ndr.model");
const { getAllNdrs, getNdrByAwb } = require("./tms.service");
const { unwrapNdr, normalizeLanguage } = require("./conversation.service");

function mapNdr(ndr) {
  return {
    awb: ndr.awb,
    brand: ndr.brand || null,
    reasonCode: ndr.reason_code || ndr.reasonCode || "UNKNOWN",
    courierRemark: ndr.courier_remark || ndr.courierRemark || null,
    attemptNo: Number(ndr.attempt_no || ndr.attemptNo || 1),
    paymentMode: String(ndr.payment_mode || ndr.paymentMode || "COD")
      .toUpperCase()
      .includes("PREPAID")
      ? "PREPAID"
      : "COD",
    preferredLanguage: normalizeLanguage(
      ndr.preferred_language || ndr.customer?.preferred_language,
    ),
    status: ndr.status || "OPEN",
    lastSyncedAt: new Date(),
  };
}
async function syncNdrs(apiKey) {
  const records = await getAllNdrs(apiKey);
  if (!records.length) return { totalFetched: 0, inserted: 0, updated: 0 };
  const operations = records
    .filter((n) => n.ndr_id || n.id || n._id)
    .map((ndr) => ({
      updateOne: {
        filter: { ndrId: String(ndr.ndr_id || ndr.id || ndr._id) },
        update: { $set: mapNdr(ndr) },
        upsert: true,
      },
    }));
  if (!operations.length)
    throw new Error("TMS returned NDR records without identifiers");
  const result = await NDR.bulkWrite(operations, { ordered: false });
  return {
    totalFetched: records.length,
    inserted: result.upsertedCount || 0,
    updated: result.modifiedCount || 0,
  };
}
async function syncNdrByAwb(awb, apiKey) {
  if (!awb) throw new Error("AWB is required");
  const response = await getNdrByAwb(awb, apiKey);
  const ndr = unwrapNdr(response);
  if (!ndr) throw new Error("NDR not found in TMS");
  const id = ndr.ndr_id || ndr.id || ndr._id;
  if (!id) throw new Error("NDR ID is missing");
  return NDR.findOneAndUpdate(
    { ndrId: String(id) },
    { $set: mapNdr(ndr) },
    { returnDocument: 'after' , upsert: true, runValidators: true },
  );
}

module.exports = { syncNdrs, syncNdrByAwb };
