const BlogDetails = require("../../models/Blogs/BlogDetails");
const Projects = require("../../models/Projects");
const axios = require("axios");
const https = require("https");
const { extractBlogImagePath } = require("../../utils/ImagePathUtils");
const cron = require("node-cron");
const { forcePostToReddit } = require("../SocialMedia/RedditConnect");
const RedditModel = require("../../models/SocialMedia/RedditModel");

async function sendBlog(
  blogID,
  topic,
  blogDescription,
  publishDate,
  approvedDate,
  status,
  webhookUrl,
  postingDate,
  primaryImageUrl
) {
  const payload = {
    BlogID: blogID,
    Topic: topic,
    BlogDescription: blogDescription,
    PublishDate: publishDate,
    ApprovedDate: approvedDate,
    Status: status,
    PostingDate: postingDate,
    ImageUrl: primaryImageUrl,
  };

  const agent = new https.Agent({ keepAlive: false });

  try {
    const response = await axios.post(webhookUrl, payload, {
      timeout: 10000,
      httpsAgent: agent,
    });

    return { success: true, data: response.data };
  } catch (error) {
    if (error.response) {
      console.error(
        "Response error of php function while posting blog :",
        error.response.status
      );
      return { success: false, message: "Blog posting fail on php website" };
    } else if (error.request) {
      console.error("No response received:", error.request);
      return { success: false, message: "No response received" };
    } else {
      console.error("Error:", error.message);
      return { success: false, message: error.message };
    }
  }
}

//forceposting to php
exports.sendBlog = async (blogID) => {
  try {
    if (!/^[0-9a-fA-F]{24}$/.test(blogID)) {
      return { success: false, message: "Invalid Blog ID format" };
    }

    const blog = await BlogDetails.findById(blogID);
    if (!blog) {
      return { success: false, message: "Blog not found" };
    }

    // Check if the blog is approved
    if (blog.status !== "approved") {
      return { success: false, message: "Blog is not approved for publishing" };
    }

    const projectId = blog.PId;
    const projectDetails = await Projects.findById(projectId);
    const webhook = projectDetails.webhookUrl;
    const webhookUrl = `${webhook}/webhook.php`;

    if (!projectDetails) {
      return { success: false, message: "Project details not found" };
    }

    const topic = blog.topic;
    const blogDescription = blog.blogDescription;
    const publishDate = blog.PublishDate;
    const approvedDate = blog.approvedDate;
    const status = blog.status;
    const postingDate = new Date();

    const imageUrls = blog.blogImage.map((imagePath) =>
      extractBlogImagePath(imagePath)
    );

    const primaryImageUrl =
      imageUrls.length > 0 ? imageUrls[0] : "No image available";

    const blogResponse = await sendBlog(
      blogID,
      topic,
      blogDescription,
      publishDate,
      approvedDate,
      status,
      webhookUrl,
      postingDate,
      primaryImageUrl
    );
    if (!blogResponse.success) {
      return {
        success: false,
        message: blogResponse.message || "Failed to post blog to PHP site",
      };
    }

    // Update blogPostingStatus to "Published" after successful send
    if (blogResponse.success) {
      blog.blogPostingStatus = "Published";
      blog.PostingDate = postingDate;
      blog.websitePost = true;
      //await blog.save();
    }
    // Check if the Reddit account is connected and post to Reddit
    const redditUser = await RedditModel.findOne({ userId: blog.user });
    if (redditUser) {
      const redditResponse = await forcePostToReddit(
        redditUser.accessToken,
        topic,
        blogDescription,
        primaryImageUrl
      );
      if (redditResponse.success) {
        blog.redditPost = true;
      }
    }

    await blog.save();
    return {
      success: true,
      message: "Article sent successfully",
      data: blogResponse.data,
    };
  } catch (error) {
    console.error("Error while sending article:", error.message);
    return { success: false, message: "Failed to send article" };
  }
};
