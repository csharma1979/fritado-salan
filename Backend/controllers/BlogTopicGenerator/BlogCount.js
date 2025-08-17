const User = require("../../models/User");
const BlogDetails = require("../../models/Blogs/BlogDetails");
const BlogCount = require("../../models/Blogs/BlogCount");
const Projects = require("../../models/Projects");
const BlogTopic = require("../../models/Blogs/BlogTopic");
const cron = require("node-cron");
const LinkedinBlog = require("../../models/SocialMediaBlogs/LinkedinBlog");

// save the count of approvedBlog , publishedBlog , pendingBlog base userId and PID and both
exports.saveBlogCountForUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Find the project details for the user
    const ProjectDetails = await Projects.findOne({ user: userId }).exec();
    const projectId = ProjectDetails._id;

    const totalBlogTopics = await BlogTopic.find({ user: userId }).exec();
    const totalTopicsCount = totalBlogTopics.reduce(
      (acc, blog) => acc + blog.topics.length,
      0
    );
    

    // Count blogs based on the specific statuses
    const approvedBlog = await BlogDetails.countDocuments({
      user: userId,
      PId: projectId,
      blogPostingStatus: "Pending",
      status:"approved",
    }).exec();

    const pendingBlog = await BlogDetails.countDocuments({
      user: userId,
      PId: projectId,
      status: "approved",
    }).exec();

    const publishedCount = await BlogDetails.countDocuments({
      user: userId,
      PId: projectId,
      blogPostingStatus: "Published",
    }).exec();

    if (isNaN(approvedBlog) || isNaN(pendingBlog) || isNaN(publishedCount)) {
      throw new Error("Invalid count values");
    }

    // Calculate pending blogs: total topics - (approved blogs + published blogs)
    const pendingCount = totalTopicsCount - pendingBlog;
    //const approvedCount = totalTopicsCount - approvedBlog;
   


    //Count Linkedin blogs based on the specific statuses --> to be modified
    const linkedinApprovedCount = await LinkedinBlog.countDocuments({
      user: userId,
      blogPostingStatus: "Pending",
      status:"approved",
    }).exec();

    const linkedinPendingCount = await LinkedinBlog.countDocuments({
      user: userId,
      status: "pending",
    }).exec();

    const linkedinPublishedCount = await LinkedinBlog.countDocuments({
      user: userId,
      blogPostingStatus: "Published",
    }).exec();

    // Check if a BlogCount record already exists for this user and project
    let blogCountRecord = await BlogCount.findOne({
      user: userId,
      PId: projectId,
    });

    if (blogCountRecord) {
      // Update the existing BlogCount record
      blogCountRecord.ApprovedBlogs = approvedBlog;
      blogCountRecord.PendingBlogs = pendingCount;
      blogCountRecord.PublishedBlogs = publishedCount;
      blogCountRecord.LinkedinApprovedBlogs = linkedinApprovedCount;
      blogCountRecord.LinkedinPendingBlogs = linkedinPendingCount;
      blogCountRecord.LinkedinPublishedBlogs = linkedinPublishedCount;
      await blogCountRecord.save();
    } else {
      // Create a new BlogCount record
      blogCountRecord = new BlogCount({
        user: userId,
        PId: projectId,
        ApprovedBlogs: approvedBlog,
        PendingBlogs: pendingCount,
        PublishedBlogs: publishedCount,
        LinkedinApprovedBlogs: linkedinApprovedCount,
        LinkedinPendingBlogs: linkedinPendingCount,
        LinkedinPublishedBlogs: linkedinPublishedCount,
      });
      await blogCountRecord.save();
    }
    return res.status(200).json({
      success: true,
      message: "Blog count saved for this user successfully",
      blogCountRecord,
    });
    //console.log(`Blog count saved for user ${userId}`);
  } catch (error) {
    console.log(`Error saving blog count for user :`, error);
  }
};

//fetch the all details of blogCount db
exports.fetchBlogCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const projectDetails = await Projects.findOne({ user: userId }).exec();
    if (!projectDetails) {
      return res.status(404).json({
        success: false,
        message: "Project details not found",
      });
    }

    const projectId = projectDetails._id;

    const counts = await BlogCount.findOne({ user: userId, PId: projectId });
    if (!counts) {
      return res.status(404).json({
        success: false,
        message: "No blog counts found",
      });
    }

    return res.status(200).json({
      success: true,
      data: counts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching blog counts",
      error: error.message,
    });
  }
};


