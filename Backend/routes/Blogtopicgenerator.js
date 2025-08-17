const express = require("express");
const router = express.Router();
const { auth, checkAndUpdatePlanStatus } = require("../middlewares/auth");
const multer = require("multer");
const User = require("../models/User");
const cron = require("node-cron");

const upload = multer({
  dest: "uploads/", // Adjust the destination folder as per your project structure
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/vnd.ms-excel",
      "text/csv",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV and Excel files are allowed"));
    }
  },
});

const {
  sendBlogToNextJs,
} = require("../controllers/BlogTopicGenerator/sendBlogToNodejs");
const {
  executeWorkflow,
} = require("../controllers/BlogTopicGenerator/SendBlogToWordpress");

const {
  saveBlogTopic,
  getBlogTopics,
  addNewBlogTopic,
  uploadBlogTopicsFile,
  downloadBlogTopicsFile,
} = require("../controllers/BlogTopicGenerator/BlogTopicGenerator");

const {
  saveBlogs,
  saveBlogImage,
  getAllBlogs,
  checkBlogsAvailability,
  getEachSingleBlogs,
  updateBlogDescription,
  approveBlog,
  getBlogStatusByTopic,
  getRecentBlogPost,
  scheduleBlogPostTime,
  getUserBlogSchedule,
  // sendBlog,
  uploadBlogImage,
  selectBlogImage,
  updatePublishDate,
  deleteBlogAndBlogTopic,
} = require("../controllers/BlogTopicGenerator/BlogDetails");

const {
  saveBlogCountForUser,
  fetchBlogCount,
} = require("../controllers/BlogTopicGenerator/BlogCount");
const { sendBlog } = require("../controllers/BlogTopicGenerator/sendBlogToPHP"); //

router.post("/save-blog-counts", auth, saveBlogCountForUser);
router.get("/get-blog-count", auth, fetchBlogCount);

router.post("/blog-topic-generator", auth, saveBlogTopic);
router.get("/fetch-blog-topics", auth, getBlogTopics);
router.post("/add-blog-topic", auth, addNewBlogTopic);
router.post(
  "/upload-blog-topics",
  auth,
  upload.single("file"),
  uploadBlogTopicsFile
);
router.get("/download-excel/blog-topics", auth, downloadBlogTopicsFile);

//blog content related route
router.post("/save-blogs", auth, saveBlogs);
router.get("/get-allblogs", auth, getAllBlogs);
router.get("/check-blogs", auth, checkBlogsAvailability);
router.get("/fetch-eachBlogs/:topic(*)", auth, getEachSingleBlogs);
router.put("/update-each-blog-desc", auth, updateBlogDescription);
router.put("/blogs/:blogId/approve", approveBlog); 
router.post("/blogs/status", getBlogStatusByTopic);
router.get("/recent-blogs/publish", auth, getRecentBlogPost);
router.put("/update-publish-date", updatePublishDate);
router.delete("/delete-topic", auth, deleteBlogAndBlogTopic);

router.post("/save/blog-image", auth, saveBlogImage);
router.post("/blog/:blogId/upload-image", auth, uploadBlogImage);
router.put("/blog/selected-image", auth, selectBlogImage);

// schedule blog post time route
router.post("/schedule-blog-time", auth, scheduleBlogPostTime);
router.get("/fetch-user-scheduled-time", auth, getUserBlogSchedule);

//route to send blog in webhook url to php integrated website--force post
router.post("/send-blog-post/Php_webhook", auth, async (req, res) => {
  const { blogID } = req.body;

  if (!blogID) {
    return res
      .status(400)
      .json({ success: false, message: "Blog ID is required" });
  }

  try {
    const response = await sendBlog(blogID);
    if (response.success) {
      return res.status(200).json(response);
    } else {
      return res.status(500).json(response); // error message from logic
    }
  } catch (error) {
    console.error("Error in send-blog-post route:", error.message);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

//route to send blog to wordpress integrated website-- force post
router.post("/publish-blog", async (req, res) => {
  const { blogId, wordpressUrl } = req.body;

  if (!blogId || !wordpressUrl) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const result = await executeWorkflow(blogId, wordpressUrl);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(500).json(result); // error message from logic
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error publishing blog", error: error.message });
  }
});

router.post("/publish-blog/node", async (req, res) => {
  const { blogId, userApiUrl } = req.body;

  if (!blogId || !userApiUrl) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    await sendBlogToNextJs(userApiUrl, blogId);
    res
      .status(200)
      .json({ message: "Blog sent to Nodejs website successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Error publishing blog on nodejs website",
      error: error.message,
    });
  }
});

// cron job to update user's accountStatus and activePlan name at 5 pm everyday it will run
cron.schedule("0 17 * * *", async () => {
  console.log("Running checkAndUpdatePlanStatus cron job...");
  await checkAndUpdatePlanStatus();
  console.log("checkAndUpdatePlanStatus execution completed.");
});

module.exports = router;
