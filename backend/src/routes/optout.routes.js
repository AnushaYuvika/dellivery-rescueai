const express = require('express');

const { optOutShipment } = require('../services/tms.service');

const router = express.Router();

// Customer opt-out
router.post('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const data = await optOutShipment(awb);

    res.status(200).json({
      success: true,
      message: 'Customer opted out successfully',
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Failed to process customer opt-out',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;