
const express = require('express');

const {
  startEvaluationConversation,
  sendEvaluationMessage
} = require('../controllers/eval.controller');

const router = express.Router();


// Start a conversation
router.post(
  '/conversations',
  startEvaluationConversation
);


// Receive customer messages
router.post(
  '/conversations/:id/messages',
  sendEvaluationMessage
);


module.exports = router;
