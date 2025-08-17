const express = require("express");
const cron = require("node-cron");

const { connectFacebook, postToPage  ,checkConnectionStatus } = require("../../controllers/SocialMedia/FacebookConnection");

const router = express.Router();

router.post("/status", checkConnectionStatus);
// Route to connect Facebook account
router.post("/connect", connectFacebook);

// Route to post to Facebook page
router.post("/post", postToPage);

module.exports = router;
