const mongoose = require("mongoose");

const packageModelSchema = new mongoose.Schema({
  packageId: {
    type: Number,
    unique: true,
    required: true,
  },
  packageName: {
    type: String,
    required: true,
  },
  packagePrice: {
    type: String,
    required: true,
  },
  validity: {
    type: String,
    required: true,
  },
  blogPost: {
    type: String,
    required: true,
  },
  keywordResearch: {
    type: String,
    required: false,
  },
  socialMediaAutomation: {
    type: String,
    required: false,
  },
  seamlessIntegration: {
    type: String,
    required: false,
    //default: "Unlimited Potential",
  },
  performanceTesting: {
    type: String,
    required: false,
    // default: "Unlimited Potential",
  },
  analyticsDashboard: {
    type: String,
    required: false,
    //default: "Unlimited Potential",
  },
  leadFlowAutomation: {
    type: String,
    required: true,
  },
  videoCreation: {
    type: String,
    required: false,
  },
});

const PackageModel = mongoose.model("PackageModel", packageModelSchema);

module.exports = PackageModel;
