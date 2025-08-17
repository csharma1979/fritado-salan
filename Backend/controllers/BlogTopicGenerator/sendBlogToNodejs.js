const BlogDetails = require("../../models/Blogs/BlogDetails");
const { extractBlogImagePath } = require("../../utils/ImagePathUtils");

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

exports.sendBlogToNextJs = async (userApiUrl, blogId) => {
  try {
   
    if (!userApiUrl) {
      console.error(`No webhook URL found for Next.js blog: ${blogId}`);
      return { success: false, message: "No webhook URL" };
    }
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
    const imageUrl =
      blog.blogImage.length > 0
        ? extractBlogImagePath(blog.blogImage[0])
        : "No image available";

    // Construct the payload inside the function
    const blogData = {
      blogTopic: blog.topic,
      blogDescription: blog.blogDescription,
      image: imageUrl,
    };
    

    const response = await fetch(userApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(blogData),
    });

    const responseText = await response.text(); 
    console.log("Raw Response:", responseText);

    const result = JSON.parse(responseText); 
    const isSuccess = result.success || response.status === 200;

    // ✅ Auto-update the blog status if successfully posted
    if (isSuccess) {
      await BlogDetails.updateOne(
        { _id: blogId },
        {
          blogPostingStatus: "Published",
          PostingDate: new Date(),
        }
      );
    }

    return {
      success: isSuccess,
      status: response.status,
      message: result.message || "Posted successfully",
      result
    };

    // return result;
    
  } catch (error) {
    console.error("Error sending blog:", error);
  }
};

