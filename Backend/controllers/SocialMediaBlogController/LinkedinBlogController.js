const LinkedinBlog = require("../../models/SocialMediaBlogs/LinkedinBlog");
const User = require("../../models/User");
const moment = require("moment");
const path = require("path");
const mongoose = require("mongoose");
const fs = require("fs");
const axios = require("axios");
const { extractImagePath } = require("../../utils/ImagePathUtils");
const LinkedIn = require("../../models/SocialMedia/LinkedinModel");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: async function (req, file, cb) {
    const userId = req.user.id;
    const user = await User.findById(userId);
    const clientId = user.userId.toString();
    // const userFolderPath = path.join(__dirname, "..", "LinkedinBlogImage");
    // if (!fs.existsSync(userFolderPath)) {
    //   fs.mkdirSync(userFolderPath, { recursive: true });
    // }
    // cb(null, userFolderPath);
    const clientFolderPath = path.join("LinkedinBlogImage", clientId); // Save relative path only
    const absolutePath = path.join(__dirname, "..", clientFolderPath);

    if (!fs.existsSync(absolutePath)) {
      fs.mkdirSync(absolutePath, { recursive: true });
    }

    cb(null, absolutePath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage }).single("image");

// for ai generated image
exports.saveLinkedinBlogImage = async (req, res) => {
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
    const existingBlog = await LinkedinBlog.findById(blogId);
    if (!existingBlog) {
      return res.status(404).json({
        success: false,
        message: `Blog with ID ${blogId} not found`,
      });
    }

    const clientId = user.userId;
    const userFolderPath = path.join(
      __dirname,
      "..",
      "LinkedinBlogImage",
      clientId
    );
    if (!fs.existsSync(userFolderPath)) {
      fs.mkdirSync(userFolderPath, { recursive: true });
    }

    const imageExtension = path.extname(new URL(blogImage).pathname);
    const imageFileName = `${existingBlog.topic.replace(
      /\s+/g,
      "_"
    )}${imageExtension}`;
    const imagePath = `${clientId}/${imageFileName}`;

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
    const imageFullPath = path.join(
      __dirname,
      "..",
      "LinkedinBlogImage",
      imagePath
    );
    fs.writeFileSync(imageFullPath, imageResponse.data);
    existingBlog.blogImage.push(imagePath);

    await existingBlog.save();

    return res.status(200).json({
      success: true,
      message: `Blog image saved for blogId ${blogId}`,
      data: {
        blogId: existingBlog._id,
        imagePath: imagePath,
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

//for ai generated content
exports.saveLinkedinBlogs = async (req, res) => {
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

    // Check if this is the first blog of the user
    //const isFirstBlog = !(await BlogDetails.exists({ user: userId }));
    const lastBlog = await LinkedinBlog.findOne({ user: userId })
      .sort({ PublishDate: -1 })
      .exec();
    let publishDate;

    if (lastBlog) {
      // If there are previous blogs, set publish date as the last blog's publish date plus 2 days
      publishDate = moment(lastBlog.PublishDate).add(2, "days").toDate();
    } else {
      // If it's the first blog, set publish date as user's signup date plus 5 days
      publishDate = moment(user.createdAt).add(6, "days").toDate();
    }

    const Blogs = new LinkedinBlog({
      topic: topic,
      blogDescription: blogDescription,
      user: user._id,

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

exports.saveLinkeidnBlogAndImage = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      console.error("Error uploading linkedin blog image:", err);
      return res.status(400).json({
        success: false,
        message: "Image upload failed",
        error: err.message,
      });
    }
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

      const currentDate = new Date();
      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() + 1);

      //const imagePath = req.file ? req.file.path : null;
      const imagePath = req.file ? req.file.path : null;
      const relativeImagePath = imagePath
        ? imagePath.replace(/^.*[\\\/]LinkedinBlogImage[\\\/](.*)$/, "$1") // Extract relative path from absolute path
        : null;

      const newBlog = new LinkedinBlog({
        topic: topic,
        blogDescription: blogDescription,
        user: user._id,
        blogImage: relativeImagePath ? [relativeImagePath] : [],

        PublishDate: nextDate,
      });
      await newBlog.save();
      return res.status(200).json({
        success: true,
        message: "Blog saved with images successfully",
        data: newBlog,
      });
    } catch (error) {
      console.error("Error saving blog:", error);
      return res.status(500).json({
        success: false,
        message: "An error occurred while saving the blog",
        error: error.message,
      });
    }
  });
};

exports.approveLinkedinBlog = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await LinkedinBlog.findById(blogId);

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
        message: "Linkedin Blog approved successfully",
        data: blog,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Linkedin Blog is already approved",
      });
    }
  } catch (error) {
    console.error("Error while approving linkedin blog:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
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

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // const allLinkedinBlogs = await LinkedinBlog.find({
    //   user: userId,
    // })
    //   .skip(skip)
    //   .limit(limit)
    //   .lean();

    const [allLinkedinBlogs, totalCount] = await Promise.all([
      LinkedinBlog.find({ user: userId }).skip(skip).limit(limit).lean(),
      LinkedinBlog.countDocuments({ user: userId }),
    ]);

    if (!allLinkedinBlogs) {
      return res.status(404).json({
        success: false,
        message: "Linkedin  Blog Details not found for this user",
      });
    }
    return res.status(200).json({
      success: true,
      message: " Linkedin Blog  Details retrieved successfully",
      data: allLinkedinBlogs,
    });
  } catch (error) {
    console.error(
      "Error While fetching all  linkedin blogs of this user:",
      error.message
    );
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

exports.getEachSingleLinkedinBlogs = async (req, res) => {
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

    // Fetch blog description by topic from the database
    const blog = await LinkedinBlog.findOne({
      user: userId,
      topic: topic,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Blog retrieved successfully by topic",
      blogId: blog._id,
      desc: blog.blogDescription,
      image: blog.blogImage,
      status: blog.status,
      approvedDate: blog.approvedDate,
      publishDate: blog.PublishDate,
    });
  } catch (error) {
    console.error("error while fetching blog detail of this topic", error);
    return res.status(500).json({
      success: false,
      message: "Internal server Error",
    });
  }
};

exports.deleteLinkedinBlog = async (req, res) => {
  const { blogId } = req.body;

  if (!blogId || !mongoose.Types.ObjectId.isValid(blogId)) {
    return res.status(400).json({ message: "Invalid blogId" });
  }

  try {
    const blog = await LinkedinBlog.findById({ _id: blogId });
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    // Delete related BlogDetails entries that match the topic and belong to the user
    await LinkedinBlog.deleteOne({ _id: blogId });
    res.status(200).json({ message: "blog details deleted successfully" });
  } catch (error) {
    console.error("Error deleting blog details:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update LinkedIn blog description
exports.updateLinkedinBlogDescription = async (req, res) => {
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

    const updatedBlog = await LinkedinBlog.findOne({
      _id: blogId,
      user: userId,
      blogPostingStatus: "Pending",
    }).exec();

    if (!updatedBlog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    updatedBlog.blogDescription = blogDescription;
    await updatedBlog.save();

    return res.status(200).json({
      success: true,
      message: "Blog description updated successfully",
      data: updatedBlog,
    });
  } catch (error) {
    console.log("Error updating blog description:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

exports.updateLinkedinPublishDate = async (req, res) => {
  try {
    const { blogId, publishDate } = req.body;

    if (!blogId || !publishDate) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const date = new Date(publishDate);
    if (isNaN(date)) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    const updatedPublishDate = await LinkedinBlog.findByIdAndUpdate(
      blogId,
      { PublishDate: date },
      { new: true }
    );

    if (!updatedPublishDate) {
      return res.status(404).json({ message: "Blog not found" });
    }

    return res.status(200).json({
      success: true,
      data: updatedPublishDate,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.forcePostToLinkedIn = async (req, res) => {
  try {
    const { blogId } = req.body;
    const userId = req.user.id;
    const blog = await LinkedinBlog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }
    // Step 2: Validate that the requesting user owns the blog
    if (blog.user.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to post this blog." });
    }

    if (blog.status !== "approved" || blog.blogPostingStatus !== "Pending") {
      return res.status(400).json({
        message:
          "Blog must be approved and have 'Pending' status to be posted to LinkedIn.",
      });
    }

    //Fetch users with LinkedIn account details
    const usersWithLinkedIn = await LinkedIn.find({ userId });

    if (!usersWithLinkedIn.length) {
      return;
    }

    for (const user of usersWithLinkedIn) {
      const { userId, accessToken, linkedinId } = user;
      const profileId = linkedinId;

      try {
        console.log("Blog image array:", blog.blogImage);
        if (!blog.blogImage || !blog.blogImage.length || !blog.blogImage[0]) {
          return res
            .status(400)
            .json({ message: "Blog image is missing or invalid." });
        }
        const constructImageUrl = (relativePath) =>
          `https://server.fritado.com/linkedin-blog-images/${relativePath}`;

        //const imageUrl = extractImagePath(blog.blogImage[0]);
        const imageUrl = constructImageUrl(blog.blogImage[0]) || "no image url";
        console.log("Extracted image URL:", imageUrl);
        //Register the image upload with LinkedIn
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
  } catch (error) {
    console.error("Error posting scheduled blogs to LinkedIn:", error);
  }
};
