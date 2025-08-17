const User = require("../models/User");
const Keyword = require("../models/BusinessProfileModels/Keywords");
const Location = require("../models/BusinessProfileModels/Location");
const BusinessProfile = require("../models/BusinessProfileModels/BusinessProfile");
const ProductAndService = require("../models/BusinessProfileModels/ProductAndServices");
const BillingPlans = require("../models/BillingsPlans/BillingPlan");
const Payment = require("../models/BillingsPlans/PaymentModel");
const BlogDetails = require("../models/Blogs/BlogDetails");
const Projects = require("../models/Projects");
const PackageModel = require("../models/SuperAdminModel/PackageModel");
const BlogTopic = require("../models/Blogs/BlogTopic");

// Utility to validate user existence
const validateUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
};

// Fetch keywords for a user
const getKeywordsForUser = async (userId) => {
  try {
    await validateUser(userId);

    const userKeywords = await Keyword.findOne({ user: userId });
    if (!userKeywords) {
      throw new Error("Keywords not found for this user");
    }

    return userKeywords;
  } catch (error) {
    console.error("Error while retrieving keywords:", error.message);
    throw error;
  }
};

// Fetch location for a user
const getLocationForUser = async (userId) => {
  try {
    await validateUser(userId);

    const userLocation = await Location.findOne({ user: userId });
    if (!userLocation) {
      throw new Error("Location not found for this user");
    }

    return userLocation;
  } catch (error) {
    console.error("Error while retrieving location:", error.message);
    throw error;
  }
};

// Fetch business profile for a user
const getBusinessProfileForUser = async (userId) => {
  try {
    await validateUser(userId);

    const existingBusinessProfile = await BusinessProfile.findOne({
      user: userId,
    });
    if (!existingBusinessProfile) {
      throw new Error(
        "Business profile not found. Please create a profile first."
      );
    }

    const { aboutBusiness, companyName, industryType } =
      existingBusinessProfile;
    return { aboutBusiness, companyName, industryType };
  } catch (error) {
    console.error("Error while retrieving business profile:", error.message);
    throw error;
  }
};

// Fetch products and services for a user
const getProductsAndServicesForUser = async (userId) => {
  try {
    await validateUser(userId);

    const userProductAndService = await ProductAndService.findOne({
      user: userId,
    });
    if (!userProductAndService) {
      throw new Error("Products or services not found for this user");
    }

    return userProductAndService;
  } catch (error) {
    console.error(
      "Error while retrieving products and services:",
      error.message
    );
    throw error;
  }
};
// Fetch User Details
const getUserDetails = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  } catch (error) {
    console.error("Error fetching user details:", error.message);
    throw error;
  }
};

// Fetch Billing Details
const getBillingDetails = async (userId) => {
  try {
    await validateUser(userId);
    const billingPlan = await BillingPlans.findOne({ user: userId });

    if (!billingPlan) {
      throw new Error("Billing plan not found for the user");
    }

    const formattedEndDate = new Date(
      billingPlan.freeTrialEndDate
    ).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    return {
      ...billingPlan.toObject(),
      freeTrialEndDateFormatted: formattedEndDate,
    };
  } catch (error) {
    console.error(
      `Error fetching billing details of ${userId}:`,
      error.message
    );
    throw error;
  }
};

// Fetch Payment Details
const getPaymentDetails = async (userId) => {
  try {
    await validateUser(userId);
    const payments = await Payment.find({ userId: userId });

    if (!payments || payments.length === 0) {
      throw new Error("Payment details not found for the user");
    }

    return payments;
  } catch (error) {
    console.error("Error fetching payment details:", error.message);
    throw error;
  }
};

// Fetch All Packages
const getAllPackages = async () => {
  try {
    const packages = await PackageModel.find();

    if (!packages || packages.length === 0) {
      throw new Error("No packages found");
    }

    return { packages };
  } catch (error) {
    console.error("Error fetching packages:", error.message);
    throw error;
  }
};

// Fetch All Blogs for a User
const getAllBlogsForUser = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const projectDetails = await Projects.findOne({ user: userId });
    if (!projectDetails) {
      throw new Error("Project not found for this user");
    }

    const projectId = projectDetails._id;

    const projectAllBlogs = await BlogDetails.find({ PId: projectId });
    // if (!projectAllBlogs || projectAllBlogs.length === 0) {
    //   // throw new Error("Blog details not found for this user");

    // }

    return projectAllBlogs;
  } catch (error) {
    console.error("Error fetching blogs for user:", error.message);
    throw error;
  }
};

const saveBlogTopic = async (userId, cleanedTopics) => {
  try {
    await validateUser(userId);

    // Find project associated with the user
    const projectDetails = await Projects.findOne({ user: userId }).exec();
    if (!projectDetails) {
      console.error(`Project details for user ID ${userId} not found`);
      return false;
    }

    const projectId = projectDetails._id;

    // Check if a BlogTopic entry already exists for this user
    let blogTopic = await BlogTopic.findOne({ user: userId });

    if (blogTopic) {
      //Update existing BlogTopic with new unique topics
      const uniqueTopics = new Set([...blogTopic.topics, ...cleanedTopics]);
      blogTopic.topics = Array.from(uniqueTopics);
      blogTopic.lastUpdated = new Date();
      await blogTopic.save();
    } else {
      blogTopic = new BlogTopic({
        topics: cleanedTopics,
        user: userId,
        PId: projectId,
        createdAt: new Date(),
      });
      await blogTopic.save();
    }

    return true;
  } catch (error) {
    console.error(
      `Error saving blog topics for user ID ${userId}:`,
      error.message
    );
    return false;
  }
};

module.exports = {
  getKeywordsForUser,
  getLocationForUser,
  getBusinessProfileForUser,
  getProductsAndServicesForUser,
  getAllBlogsForUser,
  getAllPackages,
  getPaymentDetails,
  getBillingDetails,
  getUserDetails,
  saveBlogTopic,
};
