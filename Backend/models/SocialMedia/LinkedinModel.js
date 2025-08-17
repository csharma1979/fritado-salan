const mongoose = require("mongoose");

const linkedinSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    linkedinId: {
      type: String,
    },
    companyId:{
      type: String,
       default: () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      //default: () => Date.now().toString(),
    },
    profileId:{
      type: String,
       default: () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    },
    profilePicture: {
      type: String,
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LinkedIn", linkedinSchema);
