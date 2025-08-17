const mongoose = require("mongoose");

const KeywordsSchema = new mongoose.Schema(
  {
    keywords: [
      {
        keyword: {
          type: String,
          // required: true,
        },
        searchVolume: {
          type: Number,
          // required: true,
        },
        competitionLevel: {
          type: String,
          enum: ["Low", "Medium", "High"],
          // required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
      
    ],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Keyword", KeywordsSchema);
