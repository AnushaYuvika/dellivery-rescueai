const express = require("express");
const { requireOpsKey } = require("../middleware/ops.Auth");
const {
  listConversations,
  getConversationMessages,
  getOpsMetrics,
  handoffConversation,
} = require("../controllers/ops.controller");


const router = express.Router();


router.use(requireOpsKey);
router.get("/metrics", getOpsMetrics);
router.get("/conversations", listConversations);
router.get("/conversations/:id/messages", getConversationMessages);
router.post("/conversations/:id/handoff", handoffConversation);


module.exports = router;
