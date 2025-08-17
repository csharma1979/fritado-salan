const axios = require("axios");
const qs = require("qs");
const Blog = require("../../models/Blogs/BlogDetails");
const User = require("../../models/User");
const RedditModel = require("../../models/SocialMedia/RedditModel");
const MediumModel = require("../../models/SocialMedia/MediumModel");

// Generic function to post to different platforms
const postToPlatform = async (
  platform,
  accessToken,
  title,
  description,
  imageUrl
) => {
  try {
    if (platform === "reddit") {
      const redditPostContent = {
        kind: "self",
        sr: "test", // Replace with the actual subreddit
        title: title,
        text: description,
        ...(imageUrl ? { url: imageUrl } : { text: description }),
      };

      const encodedData = qs.stringify(redditPostContent);
      const response = await axios.post(
        "https://oauth.reddit.com/api/submit",
        encodedData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      if (response.data?.json?.errors?.length > 0) {
        console.error("Reddit API Errors:", response.data.json.errors);
        return {
          success: false,
          platform: "reddit",
          errors: response.data.json.errors,
        };
      }

      return { success: true, platform: "reddit", data: response.data };
    }

    if (platform === "medium") {
      const mediumPostContent = {
        title: title,
        contentFormat: "html",
        content: `<p>${description}</p><img src="${imageUrl}" alt="Blog Image"/>`,
        publishStatus: "public",
      };

      const response = await axios.post(
        "https://api.medium.com/v1/users/me/posts",
        mediumPostContent,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      return { success: true, platform: "medium", data: response.data };
    }
  } catch (error) {
    console.error(`Error posting to ${platform}:`, error.message);
    return {
      success: false,
      platform,
      message: `Failed to post to ${platform}`,
    };
  }
};

// Controller to handle force posting to multiple platforms
exports.forcePost = async (req, res) => {
  try {
    const { blogId } = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog)
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });

    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const [redditData, mediumData] = await Promise.all([
      RedditModel.findOne({ userId }),
      MediumModel.findOne({ userId }),
    ]);

    const title = blog.topic;
    const description = blog.blogDescription;
    const imageUrl = blog.selectedImage || blog.blogImage[0];

    const postPromises = [];
    if (redditData?.accessToken) {
      postPromises.push(
        postToPlatform(
          "reddit",
          redditData.accessToken,
          title,
          description,
          imageUrl
        )
      );
    }

    if (mediumData?.accessToken) {
      postPromises.push(
        postToPlatform(
          "medium",
          mediumData.accessToken,
          title,
          description,
          imageUrl
        )
      );
    }

    const responses = await Promise.all(postPromises);

    res.json({
      success: true,
      message: "Force post operation completed",
      responses,
    });
  } catch (error) {
    console.error("Error in forcePost controller:", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
