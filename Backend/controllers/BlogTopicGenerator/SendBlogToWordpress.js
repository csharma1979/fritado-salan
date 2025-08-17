const cron = require("node-cron");
const axios = require("axios");
const User = require("../../models/User");
const BlogDetails = require("../../models/Blogs/BlogDetails");
const WebsiteType = require("../../models/ConnectWebsite/WebsiteType");
const https = require("https");
const Projects = require("../../models/Projects");
const { sendBlogToNextJs } = require("./sendBlogToNodejs");
const { sendBlog } = require("./sendBlogToPHP");
const { forcePostToReddit } = require("../SocialMedia/RedditConnect");
const RedditModel = require("../../models/SocialMedia/RedditModel");
const {extractBlogImagePath } = require("../../utils/ImagePathUtils")


const getBlogById = async (blogId) => {
  try {
    const blog = await BlogDetails.findById(blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }
    return blog;
  } catch (error) {
    console.error("Error fetching blog by ID:", error);
    throw error;
  }
};

const sendBlogToWordPress = async (blog, wordpressUrl) => {
  const data = new URLSearchParams();
  data.append("title", blog.topic);

  let rawImagePath = "";

  if (
    blog.selectedImage &&
    typeof blog.selectedImage === "string" &&
    blog.selectedImage.trim() !== ""
  ) {
    rawImagePath = blog.selectedImage.trim();
  } else if (Array.isArray(blog.blogImage) && blog.blogImage.length > 0) {
    rawImagePath = blog.blogImage[0];
  }

  const imageUrl = rawImagePath ? extractBlogImagePath(rawImagePath) : null;

  if (imageUrl) {
    data.append("image_url", imageUrl);
  }

  data.append("description", blog.blogDescription);

  try {
    const response = await axios.post(wordpressUrl, data.toString(), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (response.status === 200) {
      return {
        success: true,
        message: "Blog post successful",
      };
    } else {
      return {
        success: false,
        message: "Failed to post blog to WordPress",
      };
    }
  } catch (error) {
    console.error(
      "Error sending blog to WordPress:",
      error?.response?.data || error.message
    );
    return {
      success: false,
      message: "Error sending blog to WordPress",
    };
  }
};

exports.executeWorkflow = async (blogId, wordpressUrl) => {
  try {
    if (!blogId) {
      return { success: false, message: "Blog ID is required" };
    }

    const blog = await getBlogById(blogId);

    if (!blog) {
      return { success: false, message: "Blog not found" };
    }

    if (blog.status !== "approved") {
      return { success: false, message: "Blog is not approved" };
    }
    const topic = blog.topic;
    const blogDescription = blog.blogDescription;
    const imageUrls = blog.blogImage.map((imagePath) =>
      extractBlogImagePath(imagePath)
    );

    const primaryImageUrl =
      imageUrls.length > 0 ? imageUrls[0] : "No image available";

    const success = await sendBlogToWordPress(blog, wordpressUrl);

    if (success.success) {
      const updatedBlog = await BlogDetails.findByIdAndUpdate(
        blogId,
        {
          blogPostingStatus: "Published",
          PostingDate: new Date(),
          websitePost: true,
        },
        { new: true }
      );

      if (!updatedBlog) {
        return {
          success: false,
          message: "Failed to update blogPostingStatus",
        };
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
          updatedBlog.redditPost = true;
          await updatedBlog.save();
        }
      }
      return {
        success: true,
        message: "Blog sent to WordPress and updated successfully",
      };
    } else {
      return { success: false, message: "Failed to send blog to WordPress" };
    }
  } catch (error) {
    console.error("executeWorkflow error:", error);
    return {
      success: false,
      message: error?.message || "Internal server error",
    };
  }
};

// **Function to Post Blog on Reddit**
async function postToReddit(blog, userRedditMap) {
  try {
    const redditUser = userRedditMap[blog.user.toString()];
    if (!redditUser) {
      console.error(`No Reddit account linked for user: ${blog.user}`);
      return;
    }

    let { accessToken, refreshToken, redditUsername } = redditUser;

    // **Check if Access Token is Expired & Refresh if Needed**
    if (!accessToken || isTokenExpired(accessToken)) {
      console.log(`Refreshing Reddit token for user: ${redditUsername}`);

      if (!accessToken) {
        console.error(
          `Failed to refresh Reddit token for user: ${redditUsername}`
        );
        return;
      }
    }

    // **Prepare Blog Data for Reddit Post**
    const postData = {
      title: blog.topic,
      sr: "test", // You can store subreddit in the Reddit DB and fetch dynamically
      kind: "self", // "self" for text posts, "image" for image posts
      text: blog.blogDescription,
    };

    // **Post to Reddit**
    const response = await axios.post(
      "https://oauth.reddit.com/api/submit",
      postData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "User-Agent": "YourApp/1.0.0",
          "Content-Type": "application/json",
        },
      }
    );

    console.log(
      `Successfully posted blog "${blog.topic}" to Reddit:`,
      response.data
    );
  } catch (error) {
    console.error(
      `Error posting blog "${blog.topic}" to Reddit:`,
      error.response?.data || error.message
    );
  }
}

cron.schedule("30 17 * * *", async () => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch all blogs that need to be published today
    const blogsToPublish = await BlogDetails.find({
      status: "approved",
      PublishDate: { $gte: startOfDay, $lte: endOfDay },
      blogPostingStatus: "Pending",
    });

    if (!blogsToPublish.length) {
      console.log("No blogs to publish today.");
      return;
    }

    // Fetch website details for all users in one query
    const userIds = [
      ...new Set(blogsToPublish.map((blog) => blog.user.toString())),
    ];
    const websiteDetails = await WebsiteType.find({ user: { $in: userIds } });

    // Map userId → Website Details
    const userWebsitesMap = Object.fromEntries(
      websiteDetails.map((website) => [website.user.toString(), website])
    );

    // Fetch all project details in one query
    const projectIds = [
      ...new Set(blogsToPublish.map((blog) => blog.PId).filter(Boolean)),
    ];
    const projectDetailsList = await Projects.find({
      _id: { $in: projectIds },
    });

    // Map projectId → Webhook URL
    const projectWebhookMap = Object.fromEntries(
      projectDetailsList
        .filter((project) => project.webhookUrl)
        .map((project) => [project._id.toString(), project.webhookUrl])
    );

    // Process each blog
    for (const blog of blogsToPublish) {
      const userWebsite = userWebsitesMap[blog.user.toString()];
      if (!userWebsite) {
        console.error(`No website found for user: ${blog.user}`);
        continue;
      }

      let result;
      try {
        const postingDate = new Date();

        if (userWebsite.technology === "Wordpress") {
          const wordpressUrl = `${userWebsite.projectName}/wp-admin/admin-post.php?action=fritadoai_submit_article`;
          result = await executeWorkflow(blog._id, wordpressUrl.trim());
        } else if (userWebsite.technology === "PHP") {
          const webhookUrl = projectWebhookMap[blog.PId?.toString()];
          if (!webhookUrl) {
            console.error(`No webhook URL found for blog: ${blog._id}`);
            continue;
          }

          result = await sendBlog(blog._id);
        } else {
          const webhookUrl = projectWebhookMap[blog.PId?.toString()];

          if (!webhookUrl) {
            console.error(`No webhook URL found for blog: ${blog._id}`);
            continue;
          }

          const userApiUrl = `${webhookUrl}/api/webhook`;
          //const userApiUrl = `http://localhost:30000/fritado/api/webhook`
          result = await sendBlogToNextJs(userApiUrl, blog._id);
        }

        // If successful, update blog status
        if (result?.success || result?.status === 200) {
          await BlogDetails.updateOne(
            { _id: blog._id },
            { blogPostingStatus: "Published", PostingDate: postingDate }
          );
        } else {
          console.error(`Failed to post blog: ${blog.topic}`, result?.message);
        }
      } catch (err) {
        console.error(`Error processing blog ${blog._id}:`, err);
      }
    }
  } catch (error) {
    console.error("Error in cron job:", error);
  }
});
