const mongoose = require("mongoose");

const SmtpConfigSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  provider: { type: String, required: true },
  firstName: String,
  lastName: String,
  email: String,
  encryptedPassword: String,
  smtpHost: String,
  smtpPort: Number,
  apiKey: String,
  dailyLimit: { type: Number, default: 100 },
  isActive: { type: Boolean, default: false }, 
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("SmtpConfig", SmtpConfigSchema);
