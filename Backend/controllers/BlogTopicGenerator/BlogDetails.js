const User = require("../../models/User");
const BlogDetails = require("../../models/Blogs/BlogDetails");
const Projects = require("../../models/Projects");
const BlogTopic = require("../../models/Blogs/BlogTopic");
const BlogSchedule = require("../../models/Blogs/BlogSchedule");
const moment = require("moment");
const cron = require("node-cron");
const axios = require("axios");
const https = require("https");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { upload } = require("./UploadImage");

exports.saveBlogs = async (req, res) => {
  try {
    const { topic, blogDescription } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const ProjectDetails = await Projects.findOne({ user: userId }).exec();
    if (!ProjectDetails) {
      return res.status(404).json({
        success: false,
        message: "Project details not found",
      });
    }

    const projectId = ProjectDetails._id;

    // Check if this is the first blog of the user
    //const isFirstBlog = !(await BlogDetails.exists({ user: userId }));
    const lastBlog = await BlogDetails.findOne({ user: userId })
      .sort({ PublishDate: -1 })
      .exec();
    let publishDate;

    if (lastBlog) {
      // If there are previous blogs, set publish date as the last blog's publish date plus 2 days
      publishDate = moment(lastBlog.PublishDate).add(2, "days").toDate();
    } else {
      // If it's the first blog, set publish date as user's signup date plus 5 days
      publishDate = moment(user.createdAt).add(5, "days").toDate();
    }

    const Blogs = new BlogDetails({
      topic: topic,
      blogDescription: blogDescription,
      user: user._id,
      PId: projectId,
      PublishDate: publishDate,
    });
    const newBlog = await Blogs.save();

    return res.status(200).json({
      success: true,
      message: "Blogs saved in database successfully",
      data: newBlog,
    });
  } catch (error) {
    console.log("Internal server error, can't save blog", error);
    return res.status(500).json({
      success: false,
      message: "Error in saving Blogs",
      error: error.message,
    });
  }
};

exports.uploadBlogImage = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      console.error("Error uploading file:", err);
      return res.status(400).json({
        success: false,
        message: "File upload failed",
        error: err.message,
      });
    }

    try {
      const blogId = req.params.blogId;
      //const imagePaths = req.files.map((file) => file.path);

      const imagePaths = req.files.map((file) => {
        const fullPath = path.relative(
          path.join(__dirname, "..", "BlogImage"),
          file.path
        );
        return fullPath.replace(/\\/g, "/"); // Normalize to forward slashes for URLs
      });

      const existingBlog = await BlogDetails.findById(blogId);
      if (!existingBlog) {
        return res.status(404).json({
          success: false,
          message: `Blog with ID ${blogId} not found`,
        });
      }

      existingBlog.blogImage = Array.isArray(existingBlog.blogImage)
        ? existingBlog.blogImage
        : [];

      existingBlog.blogImage.push(...imagePaths);
      await existingBlog.save();

      return res.status(200).json({
        success: true,
        message: `Images uploaded successfully for blog ID ${blogId}`,
        data: {
          blogId: existingBlog._id,
          imagePaths: imagePaths,
        },
      });
    } catch (error) {
      console.error("Error saving blog images:", error);
      return res.status(500).json({
        success: false,
        message: "An error occurred while saving the blog images",
        error: error.message,
      });
    }
  });
};

exports.selectBlogImage = async (req, res) => {
  const { blogId, imagePath } = req.body;
  const userId = req.user.id;
  try {
    if (!blogId || !imagePath) {
      return res.status(400).json({
        success: false,
        message: "Both blogId and imagePath are required",
      });
    }

    const existingBlog = await BlogDetails.findOne({
      _id: blogId,
      user: userId,
    });

    if (!existingBlog) {
      return res.status(404).json({
        success: false,
        message: `Blog with ID ${blogId} not found or does not belong to the authenticated user`,
      });
    }
    // Update the selectedImage field
    existingBlog.selectedImage = imagePath;
    await existingBlog.save();

    return res.status(200).json({
      success: true,
      message: `Selected image updated successfully for blog ID ${blogId}`,
      data: {
        blogId: existingBlog._id,
        selectedImage: existingBlog.selectedImage,
      },
    });
  } catch (error) {
    console.error("Error updating selected image:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating the selected image",
      error: error.message,
    });
  }
};

//ai generated
exports.saveBlogImage = async (req, res) => {
  const { blogId, blogImage } = req.body;
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const existingBlog = await BlogDetails.findById(blogId);
    if (!existingBlog) {
      return res.status(404).json({
        success: false,
        message: `Blog with ID ${blogId} not found`,
      });
    }

    const clientId = user.userId;
    const userFolderPath = path.join(__dirname, "..", "BlogImage", clientId);
    if (!fs.existsSync(userFolderPath)) {
      fs.mkdirSync(userFolderPath, { recursive: true });
    }

    const imageExtension = path.extname(new URL(blogImage).pathname);
    const imageFileName = `${existingBlog.topic.replace(
      /\s+/g,
      "_"
    )}${imageExtension}`;

    const relativeImagePath = path
      .join(clientId, imageFileName)
      .replace(/\\/g, "/");
    const imagePath = path.join(userFolderPath, imageFileName);

    const imageResponse = await axios.get(blogImage, {
      responseType: "arraybuffer",
    });

    // Ensure image response is valid
    if (!imageResponse || imageResponse.status !== 200) {
      return res.status(500).json({
        success: false,
        message: "Failed to download the image",
      });
    }

    fs.writeFileSync(imagePath, imageResponse.data);
    existingBlog.blogImage.push(relativeImagePath);

    await existingBlog.save();

    return res.status(200).json({
      success: true,
      message: `Blog image saved for blogId ${blogId}`,
      data: {
        blogId: existingBlog._id,
        imagePath: relativeImagePath,
      },
    });
  } catch (error) {
    console.error(`Error saving blog image for blogId ${blogId}:`, error);
    return res.status(500).json({
      success: false,
      message: "Error saving blog image",
      error: error.message,
    });
  }
};

exports.getAllBlogs = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);
    // console.log("user", user)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const ProjectDetails = await Projects.findOne({ user: userId }).exec();
    const projectId = ProjectDetails._id;
    // console.log("projectId" , projectId);

    const projectAllBlogs = await BlogDetails.find({
      PId: projectId,
    });
    if (!projectAllBlogs) {
      return res.status(404).json({
        success: false,
        message: "Blog Details not found for this user",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Blog  Details retrieved successfully",
      data: projectAllBlogs,
    });
  } catch (error) {
    console.error(
      "Error While fetching all blogs of this user:",
      error.message
    );
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

exports.checkBlogsAvailability = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    // Step 1: Fetch all PIds from BlogTopic for the user
    const distinctPIds = await BlogTopic.distinct("PId", { user: userId });
    // console.log("distinctPIds", distinctPIds);

    const missingTopics = [];

    // Step 2 & 3: Iterate through each PId and check if corresponding blogs exist
    for (const pid of distinctPIds) {
      // Find the document in BlogTopic collection for the current PId
      const blogTopicDoc = await BlogTopic.findOne({ PId: pid });
      // console.log(" blogTopicDoc ", blogTopicDoc);
      // Check if blogTopicDoc exists
      if (blogTopicDoc) {
        const topics = blogTopicDoc.topics.map((topic) => topic.toLowerCase());

        // Fetch all blogs related to the current PId from BlogDetails
        const blogsFromBlogDetails = await BlogDetails.find({
          PId: pid,
        }).select("topic");

        // Check if each topic has a corresponding blog
        for (const topic of topics) {
          const blogExists = blogsFromBlogDetails.some(
            (blog) => blog.topic && blog.topic.toLowerCase() === topic
          );
          if (!blogExists) {
            missingTopics.push(topic);
          }
        }
      } else {
        // Handle case where no BlogTopic document is found for the current PId
        console.error("No BlogTopic document found for PId:", pid);
      }
    }

    // Step 4: Return missing topics
    if (missingTopics.length === 0) {
      return res.status(200).json({
        success: true,
        message: "All blog topics have corresponding blogs in the database",
      });
    } else {
      return res.json({
        success: false,
        message:
          "Some blog topics do not have corresponding blogs in the Blog Details database",
        missingTopics: missingTopics,
      });
    }
  } catch (error) {
    console.error("Error while checking blog availability:", error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

exports.getEachSingleBlogs = async (req, res) => {
  try {
    const userId = req.user.id;
    const { topic } = req.params;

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
        message: "Project details not found for this user",
      });
    }

    const projectId = projectDetails._id;

    // Fetch blog description by topic from the database
    const blog = await BlogDetails.findOne(
      {
        PId: projectId,
        topic: topic,
      }
      //{ blogDescription: 1, blogId: 1 }
    );

    if (!blog || !blog.blogDescription) {
      return res.status(404).json({
        success: false,
        message: "No blog found for this topic",
      });
    }

    //console.log("Blog description:", blog.blogDescription);

    return res.status(200).json({
      success: true,
      message: "Blog retrieved successfully by topic",
      blogId: blog._id,
      topic: blog.topic,
      data: blog.blogDescription,
      image: blog.blogImage,
      selectedImage: blog.selectedImage,
      blogPostingStatus: blog.blogPostingStatus,
    });
  } catch (error) {
    console.error("error while fetching blog detail of this topic", error);
    return res.status(500).json({
      success: false,
      message: "Internal server Error",
    });
  }
};

exports.updateBlogDescription = async (req, res) => {
  try {
    const { blogId, blogDescription } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if (!blogId || !blogDescription) {
      return res.status(400).json({
        success: false,
        message: "Blog ID and Blog Description are required",
      });
    }

    const blog = await BlogDetails.findOne({
      _id: blogId,
      user: userId,
      blogPostingStatus: "Pending",
    }).exec();

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    blog.blogDescription = blogDescription;
    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Blog description updated successfully",
      data: blog,
    });
  } catch (error) {
    console.log("Internal server error, can't update blog description", error);
    return res.status(500).json({
      success: false,
      message: "Error in updating blog description",
    });
  }
};

exports.approveBlog = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await BlogDetails.findById(blogId);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.status !== "approved") {
      blog.status = "approved";
      blog.approvedDate = new Date();
      await blog.save();

      return res.status(200).json({
        success: true,
        message: "Blog approved successfully",
        data: blog,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Blog is already approved",
      });
    }
  } catch (error) {
    console.error("Error while approving blog:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


exports.getBlogStatusByTopic = async (req, res) => {
  try {
    const { topics } = req.body;

    if (!Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid topics array" });
    }

    const blogs = await BlogDetails.find({ topic: { $in: topics } }).lean();

    const blogMap = new Map();
    blogs.forEach((blog) => {
      blogMap.set(blog.topic, {
        blogId: blog._id,
        blogTopic: blog.topic,
        status: blog.status,
        blogPostingStatus: blog.blogPostingStatus,
        approvedDate: formatDate(blog.approvedDate),
        publishDate: formatDate(blog.PublishDate),
        PostingDate: formatDate(blog.PostingDate),
        redditPostStatus: blog.redditPostStatus,
      });
    });

    // Ensure all topics are included in response
    const response = topics.map((topic) => {
      return blogMap.get(topic) || {
        blogId: "N/A",
        blogTopic: topic,
        status: "Not Found",
        blogPostingStatus: "N/A",
        approvedDate: "N/A",
        publishDate: "N/A",
        PostingDate: "N/A",
        redditPostStatus: "N/A",
      };
    });

    res.status(200).json({ success: true, data: response });
  } catch (error) {
    console.error("Error fetching blog statuses:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

function formatDate(date) {
  if (!date) return "-------";
  const d = new Date(date);
  return isNaN(d.getTime()) ? "-------" : d.toISOString().slice(0, 10);
}




// function to update blogs in overview page of current blog posts
exports.getRecentBlogPost = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to the beginning of the day

    // Fetch recent blog post
    //PublishDate: { $gte: today } filters the documents to those where the PublishDate field is greater than or equal to today. This means we're looking for blog posts published today or later.
    const recentBlog = await BlogDetails.findOne({
      user: userId,
      PublishDate: { $gte: today },
    })
      .sort({ PublishDate: 1 }) // Ascending order
      .limit(1);

    // Fetch upcoming blog posts
    const upcomingBlogs = await BlogDetails.find({
      user: userId,
      PublishDate: { $gt: today },
    }).sort({ PublishDate: 1 });

    // Fetch published blog topics
    const publishedBlogs = await BlogDetails.find({
      user: userId,
      blogPostingStatus: "Published",
    })
      .select("topic PublishDate")
      .sort({ PublishDate: 1 });

    const responseData = {
      recentBlog: recentBlog || null,
      upcomingBlogs: upcomingBlogs || [],
      publishedBlogs: publishedBlogs || [],
    };

    if (!recentBlog && upcomingBlogs.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No recent or upcoming blog posts found",
      });
    }
    //console.log(responseData ,"responseData")
    return res.status(200).json({
      success: true,
      message: "Recent and upcoming blog posts fetched successfully",
      data: responseData,
    });
  } catch (error) {
    console.error(
      "Error while fetching recent and upcoming blog posts:",
      error
    );
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.scheduleBlogPostTime = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      startDate,
      endDate,
      blogAutoPostNumber,
      blogAutoPostUnit,
      blogAutoPostTime,
    } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    //chek this user is already exist or not in BlogTopic and BlogDetails db
    //if exist then check for blogSchedule and do below steps else show warning user not exist
    const blogTopic = await BlogTopic.findOne({ user: userId });
    const blogDetails = await BlogDetails.findOne({ user: userId });

    if (!blogTopic || !blogDetails) {
      return res.status(404).json({
        success: false,
        message: "User has no associated blog topics or details",
      });
    }
    //check this user is already exist in blogSchedule db
    let blogSchedule = await BlogSchedule.findOne({ user: userId });
    //then don't create new object for it just update the data of that user (don't duulicate the data for the same user)
    if (blogSchedule) {
      blogSchedule.startDate = startDate;
      blogSchedule.endDate = endDate;
      blogSchedule.blogAutoPostNumber = blogAutoPostNumber;
      blogSchedule.blogAutoPostUnit = blogAutoPostUnit;
      blogSchedule.blogAutoPostTime = blogAutoPostTime;
    } else {
      //if user is not exist in blogSchedule DB then create a new entry for that user
      blogSchedule = new BlogSchedule({
        user: userId,
        startDate: startDate,
        endDate: endDate,
        blogAutoPostNumber: blogAutoPostNumber,
        blogAutoPostUnit: blogAutoPostUnit,
        blogAutoPostTime: blogAutoPostTime,
      });
    }

    await blogSchedule.save();

    return res.status(200).json({
      success: true,
      message: "Blog post schedule saved successfully",
      blogSchedule,
    });
  } catch (error) {
    console.log(
      "Error while scheduling post time ",
      error.message,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: "Internal server error in scheduling post time",
    });
  }
};

exports.getUserBlogSchedule = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if the user exists in BlogTopic and BlogDetails collections
    const blogTopic = await BlogTopic.findOne({ user: userId });
    const blogDetails = await BlogDetails.findOne({ user: userId });

    if (!blogTopic || !blogDetails) {
      return res.status(404).json({
        success: false,
        message: "User has no associated blog topics or details",
      });
    }

    // Retrieve the user's blog schedule
    const blogSchedule = await BlogSchedule.findOne({ user: userId });

    if (!blogSchedule) {
      return res.status(404).json({
        success: false,
        message: "Blog schedule not found for this user",
      });
    }

    return res.status(200).json({
      success: true,
      data: blogSchedule,
    });
  } catch (error) {
    console.log("Error while fetching user blog schedule ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error in fetching user blog schedule",
    });
  }
};

exports.updatePublishDate = async (req, res) => {
  try {
    const { blogId, publishDate } = req.body;

    // Ensure valid input
    if (!blogId || !publishDate) {
      return res.status(400).json({ message: "Invalid input" });
    }
    // Convert the publishDate to a valid Date object
    const date = new Date(publishDate);
    if (isNaN(date)) {
      return res.status(400).json({ message: "Invalid date format" });
    }
    // Update the publish date
    const updatedBlog = await BlogDetails.findByIdAndUpdate(
      blogId,
      { PublishDate: date },
      { new: true }
    );

    if (!updatedBlog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.status(200).json(updatedBlog);
  } catch (error) {
    console.error("Error updating publish date:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteBlogAndBlogTopic = async (req, res) => {
  const { topicName } = req.body;
  const userId = req.user.id;
  try {
    const blogTopic = await BlogTopic.findOne({
      user: userId,
      topics: topicName,
    });

    if (!blogTopic) {
      return res.status(404).json({ message: "Topic not found" });
    }

    blogTopic.topics = blogTopic.topics.filter((topic) => topic !== topicName);

    // If the topics array becomes empty, delete the entire BlogTopic document
    if (blogTopic.topics.length === 0) {
      await BlogTopic.findByIdAndDelete(blogTopic._id);
    } else {
      await blogTopic.save();
    }
    // Delete related BlogDetails entries that match the topic and belong to the user
    await BlogDetails.deleteMany({ topic: topicName, user: userId });
    res
      .status(200)
      .json({ message: "Topic and related blog details deleted successfully" });
  } catch (error) {
    console.error("Error deleting topic and blog details:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/*********************************send blog data to PHP integrated website**************************************** */
async function sendBlog(
  blogID,
  topic,
  blogDescription,
  publishDate,
  approvedDate,
  status,
  webhookUrl,
  postingDate
) {
  const payload = {
    BlogID: blogID,
    Topic: topic,
    BlogDescription: blogDescription,
    PublishDate: publishDate,
    ApprovedDate: approvedDate,
    Status: status,
    PostingDate: postingDate,
  };

  // console.log("Sending article with payload:", payload);

  const agent = new https.Agent({ keepAlive: false });

  try {
    const response = await axios.post(webhookUrl, payload, {
      timeout: 10000,
      httpsAgent: agent,
    });
    // console.log(`Status from async function: ${response.status}`);
    // console.log("Response from async function:", response.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error(
        "Response error:",
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      console.error("No response received:", error.request);
    } else {
      console.error("Error:", error.message);
    }
  }
}

exports.sendBlog = async (req, res) => {
  const { blogID } = req.body;

  try {
    const blog = await BlogDetails.findById(blogID);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Check if the blog is approved
    if (blog.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Blog is not approved for publishing",
      });
    }
    const projectId = blog.PId;
    const projectDetails = await Projects.findById(projectId);
    const webhookUrl = projectDetails.webhookUrl;
    // console.log(webhookUrl, " projectDetails");
    if (!projectDetails) {
      return res.status(404).json({
        success: false,
        message: "Project details not found",
      });
    }

    const topic = blog.topic;
    const blogDescription = blog.blogDescription;
    const publishDate = blog.PublishDate;
    const approvedDate = blog.approvedDate; // Assuming approvedDate is the same as PublishDate
    const status = blog.status;
    const postingDate = new Date();
    const blogResponse = await sendBlog(
      blogID,
      topic,
      blogDescription,
      publishDate,
      approvedDate,
      status,
      webhookUrl,
      postingDate
    );

    // Update blogPostingStatus to "Published" after successful send
    blog.blogPostingStatus = "Published";
    blog.PostingDate = postingDate;
    await blog.save();

    //  console.log(blogResponse, "blogResponse ");
    res.status(200).json({
      success: true,
      message: "Article sent successfully",
      data: blogResponse,
    });
  } catch (error) {
    console.error("Error while sending article:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send article",
    });
  }
};
