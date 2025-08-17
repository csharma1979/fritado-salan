const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const leadPromptSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    leadPrompt: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("LeadPromptSchema", leadPromptSchema);
