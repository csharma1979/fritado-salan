const RedditModel = require("../../models/SocialMedia/RedditModel");
const User = require("../../models/User");
const axios = require("axios");
const Blog = require("../../models/Blogs/BlogDetails");
const qs = require("qs");
const FormData = require("form-data");
const fs = require("fs");
const sharp = require("sharp");
const { convert } = require('html-to-text');


const { extractBlogImagePath } = require("../../utils/ImagePathUtils");

const REDDIT_AUTH_URL = "https://www.reddit.com/api/v1/authorize";
const REDDIT_TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const REDDIT_REVOKE_TOKEN_URL = "https://www.reddit.com/api/v1/revoke_token";

exports.redditAuthConnect = (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).send("User ID is required.");
  }

  const state = encodeURIComponent(
    JSON.stringify({ userId, random: "random_string" })
  );

  const authUrl = `${REDDIT_AUTH_URL}?client_id=${process.env.REDDIT_CLIENT_ID}&response_type=code&state=${state}&redirect_uri=${process.env.REDDIT_REDIRECT_URI}&duration=permanent&scope=identity,read,submit`;
  res.redirect(authUrl);
};

exports.redditAuthCallback = async (req, res) => {
  const { code, error, state } = req.query;

  if (error || !code) {
    return res.redirect(`${process.env.FRONTEND_URL}?error=auth_failed`);
  }
  let userId;
  try {
    const decodedState = JSON.parse(decodeURIComponent(state));
    userId = decodedState.userId;
  } catch (err) {
    console.error("State decoding error:", err);
    return res.redirect(`${process.env.FRONTEND_URL}?error=state_invalid`);
  }
  try {
    const tokenResponse = await axios.post(REDDIT_TOKEN_URL, null, {
      params: {
        grant_type: "authorization_code",
        code,
        redirect_uri: process.env.REDDIT_REDIRECT_URI,
      },
      auth: {
        username: process.env.REDDIT_CLIENT_ID,
        password: process.env.REDDIT_CLIENT_SECRET,
      },
    });

    const { access_token, refresh_token } = tokenResponse.data;

    const userInfo = await axios.get("https://oauth.reddit.com/api/v1/me", {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const redditUsername = userInfo.data.name;

    let redditUser = await RedditModel.findOne({ redditUsername });

    if (!redditUser) {
      redditUser = new RedditModel({
        userId,
        redditUsername,
        accessToken: access_token,
        refreshToken: refresh_token,
      });
      await redditUser.save();
    } else {
      redditUser.accessToken = access_token;
      redditUser.refreshToken = refresh_token;
      redditUser.lastConnected = new Date();
      await redditUser.save();
    }
    //  https://platform.fritado.com/connect/connect-social-medias/reddit-setting
    res.redirect(
      `https://platform.fritado.com/connect/connect-social-medias/reddit-setting?access_token=${access_token}`
    );
  } catch (error) {
    console.error("Token exchange error:", error);
    res.redirect(
      `${process.env.FRONTEND_URL}/connect?error=token_exchange_failed`
    );
  }
};

exports.submitRedditTestPost = async (req, res) => {
  const content =
    "This is a test post to verify Reddit integration on." +
    new Date().toISOString();

  const userId = req.user.id;
  const user = await User.findById(userId);

  if (!user) {
    return res.status(401).json({ error: "User not found" });
  }

  const redditUser = await RedditModel.findOne({ userId });

  if (!redditUser) {
    return res.status(404).json({
      success: false,
      message: "No Reddit data found for the user.",
    });
  }

  // Post the content to Reddit
  try {
    await axios.post(
      "https://oauth.reddit.com/api/submit",
      {
        kind: "self",
        sr: "test",
        title: content.slice(0, 300),
        text: content,
      },
      {
        headers: {
          Authorization: `Bearer ${redditUser.accessToken}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    res.json({ message: "Post successfully submitted to Reddit." });
  } catch (error) {
    console.error("Reddit posting error:", error);
    res.status(500).json({ error: "Failed to post to Reddit" });
  }
};

exports.getRedditUserData = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userRedditData = await RedditModel.findOne({ userId });
    if (!userRedditData) {
      return res.status(404).send("No Reddit data found for this userId");
    }

    return res.status(200).json({
      success: true,
      message: "Reddit data fetched successfully",
      data: userRedditData,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
};

exports.redditDisconnect = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const redditUser = await RedditModel.findOne({ userId });
    if (!redditUser) {
      return res.status(404).json({
        success: false,
        message: "No Reddit  data found for this user",
      });
    }

    //revoke the reddit access token
    await axios.post(
      REDDIT_REVOKE_TOKEN_URL,
      new URLSearchParams({
        token: redditUser.accessToken,
        token_type_hint: "access_token",
      }),
      {
        auth: {
          username: process.env.REDDIT_CLIENT_ID,
          password: process.env.REDDIT_CLIENT_SECRET,
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    // Revoke the refresh token as well (optional but recommended)
    await axios.post(
      REDDIT_REVOKE_TOKEN_URL,
      new URLSearchParams({
        token: redditUser.refreshToken,
        token_type_hint: "refresh_token",
      }),
      {
        auth: {
          username: process.env.REDDIT_CLIENT_ID,
          password: process.env.REDDIT_CLIENT_SECRET,
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    // Remove the user's Reddit connection from the database
    await RedditModel.deleteOne({ userId });
    return res.status(200).send("Reddit account disconnected successfully.");
  } catch (error) {
    console.error("Error disconnecting Reddit account:", error);
    return res.status(500).send("Failed to disconnect Reddit account.");
  }
};

// Step 1: Upload the image to Reddit to get the media ID
// Function to upload an image to Reddit
const uploadImageToReddit = async (accessToken, imageUrl) => {
  try {
    console.log("Downloading image from URL:", imageUrl);

    // Download the image
    const imageResponse = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });
    const imageBuffer = Buffer.from(imageResponse.data, "binary");

    // Detect image format from the URL extension
    const imageExtension = imageUrl.split(".").pop().toLowerCase();
    const supportedFormats = ["png", "jpg", "jpeg", "webp"];
    const format = supportedFormats.includes(imageExtension)
      ? imageExtension
      : "jpeg"; // Default to JPEG if format is unknown

    console.log("Image format detected:", format);

    // Resize and compress the image to reduce size below 500 KB
    const compressedImageBuffer = await sharp(imageBuffer)
      .resize({ width: 800 }) // Resize width, adjust as needed
      .toFormat(format, { quality: 80 }) // Compress image with quality setting
      .toBuffer();

    // Check the size of the compressed image
    const imageSizeKB = compressedImageBuffer.length / 1024;
    console.log(`Compressed image size: ${imageSizeKB.toFixed(2)} KB`);

    if (imageSizeKB > 500) {
      throw new Error("Image is still too large after compression.");
    }

    // Prepare the form data for image upload
    const formData = new FormData();
    formData.append("file", compressedImageBuffer, {
      filename: `image.${format}`,
      contentType: `image/${format}`,
    });

    // Upload the image to Reddit
    const response = await axios.post(
      "https://oauth.reddit.com/api/media/asset.json",
      formData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          ...formData.getHeaders(),
        },
        timeout: 10000, // Set timeout to avoid hanging requests
      }
    );

    console.log("Image upload response:", response.data);

    if (response.data?.asset?.asset_id) {
      return response.data.asset.asset_id;
    } else {
      console.error("Image upload failed:", response.data);
      throw new Error("Failed to upload image to Reddit");
    }
  } catch (error) {
    console.error(
      "Error uploading image to Reddit:",
      error.response?.data || error.message
    );
    throw new Error("Failed to upload image to Reddit");
  }
};

const forcePostToReddit = async (
  accessToken,
  title,
  description,
  mediaId,
  subreddit = "test"
) => {
  try {
    const redditPostContent = {
      kind: mediaId ? "image" : "self",
      sr: subreddit,
      title: title,
      media_id: mediaId,
      text: description,
      resubmit: true,
      sendreplies: true,
    };
    if (mediaId) {
      redditPostContent.media_id = mediaId;
    }

    const encodedData = qs.stringify(redditPostContent);

    // Make the Reddit post request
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
    console.log(response.data, "force post response");
    if (response.data?.json?.errors?.length > 0) {
      console.error("Reddit API Errors:", response.data.json.errors);
      return {
        success: false,
        message: "Failed to submit post to Reddit",
        errors: response.data.json.errors,
      };
    }

    return {
      success: true,
      message: "Post successfully submitted to Reddit.",
      data: response.data,
    };
  } catch (error) {
    console.error("Error posting to Reddit:", error);
    throw new Error("Failed to post to Reddit");
  }
};

exports.forcePostReddit = async (req, res) => {
  try {
    const { blogId } = req.body;

    // Fetch the blog details from the Blog database
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }
   
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Fetch the user's Reddit credentials from the Reddit database
    const redditData = await RedditModel.findOne({ userId: userId });
    if (!redditData) {
      return res
        .status(404)
        .json({ success: false, message: "Reddit credentials not found" });
    }

    const imageUrl =
      blog.blogImage.length > 0
        ? extractBlogImagePath(blog.blogImage[0])
        : "No image available";

    // Prepare data for the Reddit post
    const { accessToken } = redditData;
    const title = blog.topic;
    const description = blog.blogDescription;

    // Convert HTML blogDescription to plain text
    const rawHtml = blog.blogDescription || "";
    const convertedDescription = convert(rawHtml, {
      wordwrap: 130,
      selectors: [
        { selector: 'img', format: 'skip' },
        { selector: 'a', options: { hideLinkHrefIfSameAsText: true } },
      ],
    });
    const maxLength = 39000;
    const safeDescription = convertedDescription.slice(0, maxLength);


    // Step 1: Upload the image and get media ID
    let mediaId = null;
    try {
      if (imageUrl) {
        mediaId = await uploadImageToReddit(accessToken, imageUrl);
      }
    } catch (error) {
      console.warn("Image upload failed, proceeding with text-only post.");
      mediaId = null;
    }

    // Step 2: Post to Reddit with the media ID
    const redditResponse = await forcePostToReddit(
      accessToken,
      title,
      safeDescription,
      mediaId
    );

    const updatedBlog = await Blog.findByIdAndUpdate(
      blogId,
      { redditPostStatus: 'Published' },
      { new: true, useFindAndModify: false }
    );
    
    

    res.json({
      success: true,
      message: "Force post operation completed",
      redditResponse,
    });
  } catch (error) {
    console.error("Error in forcePost controller:", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
