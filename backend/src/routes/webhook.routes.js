const express = require('express');
const router = express.Router();

const { handleTmsWebhook } = require('../controllers/webhook.controller');

router.post('/tms', handleTmsWebhook);

module.exports = router;