const express = require('express');

const { initiateRTO } = require('../services/tms.service');

const router = express.Router();

// Initiate Return to Origin
router.post('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const rtoData = {
      reason: req.body.reason
    };

    const data = await initiateRTO(awb, rtoData);

    res.status(200).json({
      success: true,
      message: 'RTO initiated successfully',
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Failed to initiate RTO',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;