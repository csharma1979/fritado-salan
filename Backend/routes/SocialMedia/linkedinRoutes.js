const express = require("express");
const cron = require("node-cron");
const router = express.Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");


const {
  postScheduledBlogsToLinkedIn,
  fetchAndSaveAccessTokenLinkedin,
  getLinkedinData,
  deleteLinkedinDataofUser,
  testLinkedInPost,
} = require("../../controllers/SocialMedia/LinkedinConnection");
const { auth } = require("../../middlewares/auth");



router.post("/api/get-access-token", auth, fetchAndSaveAccessTokenLinkedin);
router.get("/fetch/user-linkedin-data", auth, getLinkedinData);

router.post("/test/linkedin-post", auth, testLinkedInPost);
router.post("/disconnect", auth, deleteLinkedinDataofUser);




cron.schedule("30 17 * * *", async () => {
  try {
    console.log("Running cron job to post blogs to LinkedIn...");

    await postScheduledBlogsToLinkedIn();
    console.log("Blogs posted to LinkedIn successfully");
  } catch (error) {
    console.error("Error running the cron job:", error);
  }
});

module.exports = router;
