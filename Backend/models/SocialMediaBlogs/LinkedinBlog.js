const mongoose = require("mongoose");

const linkednBlogSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },
    blogDescription: {
      type: String,
      required: true,
    },
    blogImage: {
      type: [String],
      default: [],
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },

    status: {
      type: String,
      enum: ["pending", "approved"],
      default: "pending",
    },
    approvedDate: {
      type: Date,
    },
    PublishDate: {
      type: Date,
    },
    blogPostingStatus: {
      type: String,
      enum: ["Pending", "Published"],
      default: "Pending",
    },
    PostingDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

const LinkedinBlogs = mongoose.model("LinkedinBlogs", linkednBlogSchema);

module.exports = LinkedinBlogs;
