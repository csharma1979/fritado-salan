const mongoose = require("mongoose");

const blogCountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    PId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Projects",
    },
    ApprovedBlogs: {
      type: Number,
    },
    PendingBlogs: {
      type: Number,
    },
    PublishedBlogs: {
      type: Number,
    },
    LinkedinApprovedBlogs: {
      type: Number,
    },
    LinkedinPendingBlogs: {
      type: Number,
    },
    LinkedinPublishedBlogs: {
      type: Number,
    },
  },
  { timestamps: true }
);

const BlogCounts = mongoose.model("BlogCounts", blogCountSchema);

module.exports = BlogCounts;
