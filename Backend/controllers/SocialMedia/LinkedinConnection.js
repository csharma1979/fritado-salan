const axios = require("axios");
const cron = require("node-cron");
const mongoose = require("mongoose");
const Blog = require("../../models/Blogs/BlogDetails");
const LinkedinBlog = require("../../models/SocialMediaBlogs/LinkedinBlog");
const LinkedIn = require("../../models/SocialMedia/LinkedinModel");
const User = require("../../models/User");
const { extractImagePath } = require("../../utils/ImagePathUtils");

exports.fetchAndSaveAccessTokenLinkedin = async (req, res) => {
  const { code } = req.body;
  const userId = req.user.id;

  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri:
      "https://platform.fritado.com/connect/connect-social-medias/linkedin-setting",
    client_id: process.env.LINKEDIN_CLIENT_ID,
    client_secret: process.env.LINKEDIN_CLIENT_SECRET,
  });

  try {
    // Fetch access token
    const response = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      params.toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token, refresh_token } = response.data;

    // Fetch LinkedIn profile data
    const profileResponse = await axios.get("https://api.linkedin.com/v2/me", {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });
    
    const {
      id: linkedinId,
      localizedFirstName,
      localizedLastName,
      profilePicture,
    } = profileResponse.data;

    const profileImageUrl = profilePicture?.displayImage;

    if (!linkedinId) {
      return res
        .status(400)
        .json({ success: false, message: "Profile ID not found" });
    }

    // Check for existing LinkedIn user
    const existingProfile = await LinkedIn.findOne({ linkedinId });
    if (
      existingProfile &&
      existingProfile.userId.toString() !== userId.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "This LinkedIn profile is already linked to another user.",
      });
    }

    //Fetch or create LinkedIn entry for the current user
    let linkedinUser = await LinkedIn.findOne({ userId });
    if (!linkedinUser) {
      linkedinUser = new LinkedIn({
        userId,
        linkedinId,
        accessToken: access_token,
        refreshToken: refresh_token,
        firstName: localizedFirstName,
        lastName: localizedLastName,
        profilePicture: profileImageUrl || "",
      });
      await linkedinUser.save();
      console.log("Creating new LinkedIn user entry:", linkedinUser);
    } else {
      linkedinUser.linkedinId = linkedinId;
      linkedinUser.accessToken = access_token;
      linkedinUser.refreshToken = refresh_token;
      linkedinUser.firstName = localizedFirstName;
      linkedinUser.lastName = localizedLastName;
      linkedinUser.profilePicture = profileImageUrl || "";
      //console.log("Updating existing LinkedIn user entry:", linkedinUser);
    }

    await linkedinUser.save();

    return res.json({
      success: true,
      accessToken: access_token,
      refreshToken: refresh_token,
      linkedinId,
      firstName: localizedFirstName,
      lastName: localizedLastName,
      profilePicture: profileImageUrl,
    });
  } catch (error) {
    console.log(error , "Error while connecting linkedin");
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch access token" });
  }
};

exports.getLinkedinData = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    // Fetch LinkedIn data for the logged-in user (userId)
    const userLinkedInData = await LinkedIn.findOne({ userId });
    if (!userLinkedInData)
      return res.status(404).send("No LinkedIn data found for this user");

    return res.status(200).json({
      success: true,
      message: "Linkeidn data fetched successfully",
      data: userLinkedInData,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
};

exports.deleteLinkedinDataofUser = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    // Find the LinkedIn data for the user
    const linkedinData = await LinkedIn.findOne({ userId });

    if (!linkedinData) {
      return res.status(404).json({
        success: false,
        message: "No LinkedIn data found for this user",
      });
    }

    // Revoke the access token from LinkedIn
    const { accessToken } = linkedinData;
    try {
      const params = new URLSearchParams({
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
        token: accessToken,
      });

      const revokeResponse = await axios.post(
        "https://www.linkedin.com/oauth/v2/revoke",
        params.toString(),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      if (revokeResponse.status === 200) {
        console.log("Access token revoked successfully.");
      } else {
        console.warn(
          "Unexpected response while revoking token:",
          revokeResponse.data
        );
      }
    } catch (revokeError) {
      console.log("Failed to revoke LinkedIn token:", revokeError);
      return res
        .status(500)
        .json({ success: false, message: "Failed to revoke LinkedIn token" });
    }

    // Find and delete the LinkedIn data for the user
    const deletedData = await LinkedIn.findOneAndDelete({ userId });

    if (!deletedData) {
      return res
        .status(404)
        .json({ message: "No LinkedIn data found for this user" });
    }

    return res.status(200).json({
      success: true,
      message: "LinkedIn data deleted successfully and session revoked",
      redirectToLinkedInLogout: true,
      linkedinLogoutUrl: `https://www.linkedin.com/m/logout/?postLogout=true`,
    });
  } catch (error) {
    console.error("Error deleting LinkedIn data:", error);
    return res
      .status(500)
      .json({ message: "Server error while deleting LinkedIn data" });
  }
};

exports.testLinkedInPost = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res
        .status(400)
        .json({ success: false, message: "Token not found" });
    }

    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const linkedinData = await LinkedIn.findOne({ userId });
    if (!linkedinData) {
      return res.status(404).json({
        success: false,
        message: "No LinkedIn data found for the user.",
      });
    }

    const { accessToken, linkedinId } = linkedinData;

    // Content for the LinkedIn post
    const testContent =
      "This is a test post to verify LinkedIn integration on." +
      new Date().toISOString();

    // Create the post body for LinkedIn
    const postBody = {
      author: `urn:li:person:${linkedinId}`,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: testContent },
          shareMediaCategory: "NONE", // No media attached
        },
      },
      visibility: {
        "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC", // Public visibility
      },
    };

    // Request headers for LinkedIn API
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      "X-Restli-Protocol-Version": "2.0.0",
      "Content-Type": "application/json",
    };

    // Make the POST request to LinkedIn API
    const postUrl = "https://api.linkedin.com/v2/ugcPosts";
    const response = await axios.post(postUrl, postBody, { headers });

    const postURN = response.data.id; // The ID of the post returned by LinkedIn
    const postURL = `https://www.linkedin.com/feed/update/${postURN}`; // Link to the LinkedIn post

    return res.status(200).json({
      success: true,
      message: "Test post successfully created on LinkedIn.",
      postURL,
    });
  } catch (error) {
    console.error("Error posting test content to LinkedIn:", error);
    return res.status(500).json({
      success: false,
      message:
        "Error posting to LinkedIn. Please check your connection or try again.",
    });
  }
};

exports.postScheduledBlogsToLinkedIn = async () => {
  try {
    // Step 1: Fetch all users who have LinkedIn connected
    const usersWithLinkedIn = await LinkedIn.find({});
   // console.log("Users with LinkedIn connected:", usersWithLinkedIn);
    if (!usersWithLinkedIn.length) {
      return;
    }

    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    // Step 2: Fetch all blogs that are scheduled for today
    const blogsToPost = await LinkedinBlog.find({
      PublishDate: { $gte: startOfDay, $lte: endOfDay },
      status: "approved",
      blogPostingStatus: "Pending",
    });
   
    // Step 3: Iterate over each user and post their associated blogs
    for (const user of usersWithLinkedIn) {
      const { userId, accessToken, linkedinId } = user;
      const profileId = linkedinId;
      // Step 4: Filter blogs associated with the current user
      const userBlogs = blogsToPost.filter(
        (blog) => blog.user.toString() === userId.toString()
      );
      if (userBlogs.length === 0) {
        console.log(`No blogs to post for user: ${userId}`);
        continue;
      }

      // Step 5: Process each blog for this user
      for (const blog of userBlogs) {
        try {
          const constructImageUrl = (relativePath) =>
            `https://server.fritado.com/linkedin-blog-images/${relativePath}`;

          //const imageUrl = extractImagePath(blog.blogImage[0]);
          const imageUrl =
            constructImageUrl(blog.blogImage[0]) || "no image url";
          //  const imageUrl = extractImagePath(blog.blogImage[0]);

          // Step 6: Register the image upload with LinkedIn
          const uploadResponse = await axios.post(
            "https://api.linkedin.com/v2/assets?action=registerUpload",
            {
              registerUploadRequest: {
                owner: `urn:li:person:${profileId}`,
                recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
                serviceRelationships: [
                  {
                    identifier: "urn:li:userGeneratedContent",
                    relationshipType: "OWNER",
                  },
                ],
                supportedUploadMechanism: ["SYNCHRONOUS_UPLOAD"],
              },
            },
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "X-Restli-Protocol-Version": "2.0.0",
                "Content-Type": "application/json",
              },
            }
          );

          const uploadUrl =
            uploadResponse.data.value.uploadMechanism[
              "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
            ].uploadUrl;
          const asset = uploadResponse.data.value.asset;

          // Step 7: Upload the image to LinkedIn
          const imageResponse = await axios.get(imageUrl, {
            responseType: "arraybuffer",
          });
          await axios.put(uploadUrl, imageResponse.data, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "image/jpeg", // Adjust if not JPEG
            },
          });

          // Step 8: Create the LinkedIn post with the image
          const postBody = {
            author: `urn:li:person:${profileId}`,
            lifecycleState: "PUBLISHED",
            specificContent: {
              "com.linkedin.ugc.ShareContent": {
                shareCommentary: {
                  text: `${blog.topic}\n${blog.blogDescription}`,
                },
                shareMediaCategory: "IMAGE",
                media: [
                  {
                    status: "READY",
                    description: { text: blog.blogDescription },
                    media: asset,
                    title: { text: blog.topic },
                  },
                ],
              },
            },
            visibility: {
              "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
            },
          };

          const postUrl = "https://api.linkedin.com/v2/ugcPosts";
          const headers = {
            Authorization: `Bearer ${accessToken}`,
            "X-Restli-Protocol-Version": "2.0.0",
            "Content-Type": "application/json",
          };

          // Step 9: Post the content to LinkedIn
          const response = await axios.post(postUrl, postBody, { headers });
          console.log(
            `Successfully posted blog "${blog.topic}" to LinkedIn:`,
            response.data
          );

          // Step 10: Mark the blog as posted in the database
          await LinkedinBlog.findByIdAndUpdate(blog._id, {
            blogPostingStatus: "Published",
            PostingDate: new Date(),
          });
        } catch (error) {
          console.error(
            `Error posting blog "${blog.topic}" to LinkedIn for user ${userId}:`,
            error
          );
        }
      }
    }
  } catch (error) {
    console.error("Error posting scheduled blogs to LinkedIn:", error);
  }
};

