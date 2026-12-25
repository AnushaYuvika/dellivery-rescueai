const { syncNdrByAwb } = require('../services/ndr.service');

async function handleTmsWebhook(req, res) {
  try {
    const { event, data } = req.body;

    // We currently support the ndr.created event.
    if (event !== 'ndr.created') {
      return res.status(200).json({
        success: true,
        message:'Event ignored'  
      });
    }

    // Extract AWB from the webhook payload.
    const awb = data?.awb || req.body.awb;

    if (!awb) {
      return res.status(400).json({
        success: false,
        message: 'AWB is missing from webhook payload'
      });
    }

    // Fetch and synchronize the latest NDR from TMS.
    const ndr = await syncNdrByAwb(awb);

    return res.status(200).json({
      success: true,
      message: 'NDR webhook processed successfully',
      data: {
        awb: ndr.awb,
        ndrId: ndr.ndrId
      }
    });
  } catch (error) {
    console.error('TMS webhook error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
}


module.exports = {
  handleTmsWebhook
};