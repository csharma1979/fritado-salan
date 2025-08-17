const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const campaignSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    campaignId: {
      type: Number,
    },
    campaignName: {
      type: String,
    },
    status: {
      type: String,
      enum: ["sent", "draft"],
      default: "draft",
      index: true,
    },
    emailSubject: {
      type: String,
    },
    prompt: {
      type: String,
    },
    emailTemplate: {
      type: String,
    },
    campaignRecipientsLists: {
      type: [String],
      default: [],
    },
    schedule: {
      isScheduled: { type: Boolean, default: false },
      sendTime: { type: Date },
      status: {
        type: String,
        enum: ["Start", "Draft", "Stop"],
        default: "Draft",
      },
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

// Ensure campaignId is unique per user
campaignSchema.index({ user: 1, campaignId: 1 }, { unique: true });

module.exports = mongoose.model("Campaign", campaignSchema);
