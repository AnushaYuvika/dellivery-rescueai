const express = require('express');

const {
  answerCall,
  handleVoiceResponse,
  handleNoResponse,
  handleCallStatus,
} = require('../controllers/voice.controller');

const router = express.Router();

router.post('/answer', answerCall);
router.post('/response', handleVoiceResponse);
router.post('/no-response', handleNoResponse);
router.post('/status', handleCallStatus);

module.exports = router;