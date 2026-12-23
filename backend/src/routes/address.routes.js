const express = require('express');

const { updateShipmentAddress } = require('../services/tms.service');

const router = express.Router();

router.post('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const addressData = {
      line1: req.body.line1,
      landmark: req.body.landmark,
      city: req.body.city,
      pincode: req.body.pincode
    };

    const data = await updateShipmentAddress(awb, addressData);

    res.status(200).json({
      success: true,
      message: 'Shipment address updated successfully',
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Failed to update shipment address',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;