const express = require("express");
const router = express.Router();
const cron = require("node-cron");
const { auth } = require("../middlewares/auth");
const {
  saveLinkedinBlogImage,
  saveLinkedinBlogs,
  getAllBlogs,
  approveLinkedinBlog,
  getEachSingleLinkedinBlogs,
  deleteLinkedinBlog,
  forcePostToLinkedIn ,
  saveLinkeidnBlogAndImage,
  updateLinkedinPublishDate,
  updateLinkedinBlogDescription
} = require("../controllers/SocialMediaBlogController/LinkedinBlogController");


router.post("/save-linkedin/image", auth, saveLinkedinBlogImage);
router.post("/save-linkedin/blog", auth, saveLinkedinBlogs);
router.get("/fetching/linkedin-blogs", auth, getAllBlogs);
router.post("/linkedin-blog/:blogId/approve", approveLinkedinBlog);
router.get("/linkedin-blog/by/:topic", auth, getEachSingleLinkedinBlogs);
router.delete("/delete/linkedin-blog", deleteLinkedinBlog);
router.post('/linkedin/force-post' , auth,forcePostToLinkedIn )
router.post('/create/linkedin-blog' , auth ,saveLinkeidnBlogAndImage)
router.put('/update/linkedin-post/publish-date' , updateLinkedinPublishDate)
router.post('/update/linkedin-blogdescription',  auth , updateLinkedinBlogDescription)



module.exports = router;
