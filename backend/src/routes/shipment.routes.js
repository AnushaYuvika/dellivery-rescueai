const express = require('express');
const { getShipmentByAwb } = require('../services/tms.service');

const router = express.Router();

// GET shipment details using AWB
router.get('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const data = await getShipmentByAwb(awb);

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      message: 'Failed to fetch shipment',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;