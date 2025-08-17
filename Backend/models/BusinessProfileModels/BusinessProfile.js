const mongoose = require("mongoose");

const BusinessProfileSchema = new mongoose.Schema(
  {
    aboutBusiness: {
      type: String,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    industryType: {
      type: String,
      trim: true,
    },
    targetAudience: {
      type: [String],
      trim: true,
    },
    targetNiche: {
      type: [String],
    },
    location: {
      type: [String],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BusinessProfile", BusinessProfileSchema);
