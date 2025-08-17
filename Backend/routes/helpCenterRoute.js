const express = require("express");
const router = express.Router();

const { helpCenterquery } = require("../controllers/HelpCenter/HelpCenter");

router.post("/send-help-center-message", helpCenterquery);

module.exports = router;
