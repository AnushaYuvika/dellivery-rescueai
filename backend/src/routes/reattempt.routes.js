const express = require('express');

const { scheduleReattempt } = require('../services/tms.service');

const router = express.Router();


// Schedule delivery reattempt
router.post('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const reattemptData = {
      date: req.body.date,
      slot: req.body.slot,
      note: req.body.note
    };

    const data = await scheduleReattempt(awb, reattemptData);

    res.status(200).json({
      success: true,
      message: 'Delivery reattempt scheduled successfully',
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Failed to schedule delivery reattempt',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;