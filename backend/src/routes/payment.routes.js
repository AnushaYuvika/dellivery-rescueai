const express = require('express');

const { updatePaymentMode } = require('../services/tms.service');

const router = express.Router();

// Update shipment payment mode
router.post('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const paymentData = {
      mode: req.body.mode
    };
    
    const data = await updatePaymentMode(awb,paymentData);

    res.status(200).json({
      success: true,
      message: 'Payment mode updated successfully',
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      success: false,
      message: ' Failed to update payment mode',
      error: error.response?.data || error.message
    });
  }
});


module.exports = router;