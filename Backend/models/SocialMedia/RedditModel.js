const mongoose = require("mongoose");

const redditSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    redditUsername: { type: String },
    accessToken: { type: String },
    refreshToken: { type: String },
    lastConnected: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reddit", redditSchema);
