const mongoose = require("mongoose");

const EmailTemplate = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  subjectTemplate: String,
  bodyTemplate: String,
  imageUrl: String,

  aiPrompt: String,

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("EmailTemplates", EmailTemplate);
