const mongoose = require("mongoose");

const facebookSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    facebookId: {
      type: String,
      required: true,
    },
    facebookAccessToken: {
      type: String,
      required: true,
    },
    tokenExpiry: {
      type: Date,
      required: true,
    },
    pages: [
      {
        pageId: {
          type: String,
          required: true,
        },
        pageName: {
          type: String,
        },
        pageAccessToken: {
          type: String,
          required: true,
        },
      },
    ],
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    profilePicture: {
      type: String,
    },
    email: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Facebook", facebookSchema);
