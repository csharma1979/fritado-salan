const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  date: {
    type: Date,
  },
  name: {
    type: String,
  },
  company: {
    type: String,
  },
  contact: {
    type: String,
  },
  email: {
    type: String,

    lowercase: true,
  },
  source: {
    type: String,
    default: "external-link",
  },
  businessDomain: {
    type: String,
  },
  address: {
    type: String,
  },
  status: { type: String, enum: ['pending', 'sent'], default: 'pending' },
  sentAt: Date,
},{
  timestamps: true,
});

module.exports = mongoose.model("Lead", leadSchema);
