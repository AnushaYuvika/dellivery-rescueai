const { syncNdrByAwb } = require("../services/ndr.service");
async function handleTmsWebhook(req, res) {
  try {
    const event = req.body?.event || req.body?.type;
    if (event !== "ndr.created")
      return res.status(200).json({ success: true, message: "Event ignored" });
    const awb = req.body?.data?.awb || req.body?.awb;
    if (!awb)
      return res
        .status(400)
        .json({
          success: false,
          message: "AWB is missing from webhook payload",
        });
    const ndr = await syncNdrByAwb(awb);
    return res
      .status(200)
      .json({
        success: true,
        message: "NDR webhook processed successfully",
        data: { awb: ndr.awb, ndrId: ndr.ndrId },
      });
  } catch (error) {
    console.error("TMS webhook processing failed:", error.message);
    return res
      .status(error.response?.status || 500)
      .json({ success: false, message: "Webhook processing failed" });
  }
}
module.exports = { handleTmsWebhook };
