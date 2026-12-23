const express = require('express');
const { getNdrs, getAllNdrs, getNdrByAwb } = require('../services/tms.service');

const router = express.Router();


// Fetch all NDR records across pages
router.get('/all', async (req, res) => {
  try {
    const data = await getAllNdrs();

    res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      message: 'Failed to fetch all NDRs',
      error: error.response?.data || error.message
    });
  }
});

// Fetch NDR records page by page
router.get('/', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const perPage = Number(req.query.per_page) || 50;

    const data = await getNdrs(page, perPage);

    res.status(200).json(data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      message: 'Failed to fetch NDRs',
      error: error.response?.data || error.message
    });
  }
});

// Fetch a particular NDR using AWB
router.get('/:awb', async (req, res) => {
  try {
    const { awb } = req.params;

    const data = await getNdrByAwb(awb);

    res.status(200).json(data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      message: 'Failed to fetch NDR',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;