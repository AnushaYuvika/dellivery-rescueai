const express = require('express');
const { checkPincodeServiceability } = require('../services/tms.service');

const router = express.Router();

router.get('/:pincode', async (req, res) => {
  try {
    const { pincode } = req.params;

    const data = await checkPincodeServiceability(pincode);

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Failed to check pincode serviceability',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;