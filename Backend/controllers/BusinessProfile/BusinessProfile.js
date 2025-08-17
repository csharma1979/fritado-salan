const BusinessProfile = require("../../models/BusinessProfileModels/BusinessProfile");
const User = require("../../models/User");

// Function to extract user ID from localStorage value
const getUserIdFromLocalStorage = (localStorageValue) => {
  try {
    const userObject = JSON.parse(localStorageValue);
    console.log(userObject._id);
    return userObject._id;
  } catch (error) {
    console.error("Error parsing localStorage value:", error);
    return null;
  }
};

const saveBusinessProfile = async (req, res) => {
  try {
    const { aboutBusiness } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const cleanedAboutBusiness = aboutBusiness.trim().replace(/\s+/g, " ");

    const existingBusinessProfile = await BusinessProfile.findOneAndUpdate(
      { user: userId },
      { aboutBusiness: cleanedAboutBusiness },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "Business Profile Data saved successfully",
      data: existingBusinessProfile,
    });
  } catch (error) {
    console.error("Error while saving Business Profile:", error);
    res.status(500).json({ message: "Failed to save Business Profile" });
  }
};

// Update Business Profile
const updateBusinessProfile = async (req, res) => {
  try {
    const { companyName, aboutBusiness } = req.body;
    const userId = req.user.id;

    // Find the business profile for the user
    let existingBusinessProfile = await BusinessProfile.findOne({
      user: userId,
    });

    if (!existingBusinessProfile) {
      // If the business profile doesn't exist, create a new one
      const newBusinessProfile = new BusinessProfile({
        aboutBusiness,
        companyName,
        user: userId,
      });
      await newBusinessProfile.save();

      return res.status(200).json({
        success: true,
        message: "Business Profile Data saved successfully",
        data: newBusinessProfile,
      });
    }

    // Update the existing business profile

    if (companyName) {
      existingBusinessProfile.companyName = companyName;
    }
    if (aboutBusiness) {
      const cleanedAboutBusiness = aboutBusiness.trim().replace(/\s+/g, " ");
      existingBusinessProfile.aboutBusiness = aboutBusiness;
    }

    // Save the updated business profile
    await existingBusinessProfile.save();

    return res.status(200).json({
      success: true,
      message: "Business Profile Data updated successfully",
      data: existingBusinessProfile,
    });
  } catch (error) {
    console.error("Error while updating Business Profile:", error);
    res.status(500).json({ message: "Failed to update Business Profile" });
  }
};

// Get Business Profile Data
const getBusinessProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the business profile for the user
    const existingBusinessProfile = await BusinessProfile.findOne({
      user: userId,
    });

    if (!existingBusinessProfile) {
      return res.status(404).json({
        success: false,
        message: "Business Profile not found. Please create a profile first.",
      });
    }

    // Extract the required data
    const {
      aboutBusiness,
      companyName,
      industryType,
      targetAudience,
      targetNiche,
      location,
    } = existingBusinessProfile;

    return res.status(200).json({
      success: true,
      message: "Business Profile Data retrieved successfully",
      data: {
        aboutBusiness,
        companyName,
        industryType,
        targetAudience,
        targetNiche,
        location,
      },
    });
  } catch (error) {
    console.error("Error while retrieving Business Profile:", error);
    res.status(500).json({ message: "Failed to retrieve Business Profile" });
  }
};

const saveCompanyAndIndustry = async (req, res) => {
  try {
    let { companyName, industryType, targetAudience, targetNiche, location } =
      req.body;
    console.log(req.body, "req.body");
    const userId = req.user.id;

    const normalizeArray = (input) => {
      if (!input) return [];
      if (typeof input === "string") {
        return input
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      }
      if (Array.isArray(input)) {
        return input
          .flatMap((item) =>
            typeof item === "string" ? item.split(",") : [item]
          )
          .map((item) => item.trim())
          .filter(Boolean);
      }
      return [];
    };

    targetNiche = normalizeArray(targetNiche);
    location = normalizeArray(location);

    if (!Array.isArray(targetAudience)) {
      targetAudience = [targetAudience]; // Convert to array if single value is sent
    }

    // if (!Array.isArray(targetNiche)) {
    //   targetNiche = [targetNiche];
    // }

    // if (!Array.isArray(location)) {
    //   location = [location];
    // }

    let existingBusinessInfo = await BusinessProfile.findOne({ user: userId });
    if (!existingBusinessInfo) {
      // If the business profile doesn't exist, create a new one with provided companyName and industryType
      const newBusinessProfile = new BusinessProfile({
        companyName,
        industryType,
        targetAudience,
        targetNiche,
        location,
        user: userId,
      });
      await newBusinessProfile.save();
      return res.status(200).json({
        success: true,
        message: "Business Profile Data saved successfully",
        data: newBusinessProfile,
      });
    }
    // Check if companyName and industryType are not already present, then add them
    if (!existingBusinessInfo.companyName && companyName) {
      existingBusinessInfo.companyName = companyName;
    }
    if (!existingBusinessInfo.industryType && industryType) {
      existingBusinessInfo.industryType = industryType;
    }

    if (targetAudience.length > 0) {
      existingBusinessInfo.targetAudience = [
        ...new Set([...existingBusinessInfo.targetAudience, ...targetAudience]),
      ];
    }

    if (targetNiche.length > 0) {
      existingBusinessInfo.targetNiche = [
        ...new Set([...existingBusinessInfo.targetNiche, ...targetNiche]),
      ];
    }

    if (location.length > 0) {
      existingBusinessInfo.location = [
        ...new Set([...existingBusinessInfo.location, ...location]),
      ];
    }

    await existingBusinessInfo.save();

    return res.status(200).json({
      success: true,
      message: "Company Name and Industry Type saved successfully",
      data: existingBusinessInfo,
    });
  } catch (error) {
    console.error("Error while saving Company Name and Industry Type:", error);
    res
      .status(500)
      .json({ message: "Failed to save Company Name and Industry Type" });
  }
};

// Update Company Name and Industry Type
const updateIndustryType = async (req, res) => {
  try {
    const { industryType } = req.body;
    const userId = req.user.id;

    // Find the existing business profile for the user
    let businessProfile = await BusinessProfile.findOne({ user: userId });

    if (!businessProfile) {
      return res.status(404).json({
        success: false,
        message: "Business profile not found for the user",
      });
    }

    // Update the industry type
    businessProfile.industryType = industryType;

    // Save the changes to the database
    await businessProfile.save();

    return res.status(200).json({
      success: true,
      message: "Industry Type updated successfully",
      data: businessProfile,
    });
  } catch (error) {
    console.error("Error while updating Industry Type:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update Industry Type",
    });
  }
};

const saveBusinessLocation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { newLocation } = req.body;

    if (!newLocation) {
      return res.status(400).json({ message: "Missing userId or newLocation" });
    }

    const updated = await BusinessProfile.findOneAndUpdate(
      { user: userId },
      { $addToSet: { location: newLocation.trim() } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Business profile not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    console.error("Error adding location:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const deleteEachBusinessLocationItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { locationName } = req.body;
    console.log(locationName, "eeq");

    if (!locationName || typeof locationName !== "string") {
      return res.status(400).json({
        success: false,
        message: "Location name is required and must be a string",
      });
    }

    const existingLocation = await BusinessProfile.findOne({
      user: userId,
    });
    if (!existingLocation) {
      return res.status(404).json({
        success: false,
        message: "Location not found for this user",
      });
    }

    if (!Array.isArray(existingLocation.location)) {
      return res.status(400).json({
        success: false,
        message: "Invalid location data format",
      });
    }

    const index = existingLocation.location.findIndex(
      (loc) => loc === locationName
    );
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Location Name not found",
      });
    }
    existingLocation.location.splice(index, 1);
    await existingLocation.save();

    return res.status(200).json({
      success: true,
      message: "Location deleted successfully",
      data: existingLocation,
    });
  } catch (error) {
    console.error("Error while deleting Location", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const editBusinessLocation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldLocation, newLocation } = req.body;

    if (
      !oldLocation ||
      !newLocation ||
      typeof oldLocation !== "string" ||
      typeof newLocation !== "string"
    ) {
      return res.status(400).json({
        message:
          "Both old and new location names are required and must be strings.",
      });
    }

    const profile = await BusinessProfile.findOne({ user: userId });
    if (!profile) {
      return res.status(404).json({ message: "Business profile not found." });
    }

    const index = profile.location.indexOf(oldLocation.trim());
    if (index === -1) {
      return res.status(404).json({ message: "Old location not found." });
    }

    profile.location[index] = newLocation.trim();
    await profile.save();

    return res.status(200).json(profile);
  } catch (err) {
    console.error("Error editing location:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const addTargetNiche = async (req, res) => {
  try {
    const userId = req.user.id;
    const { newNiche } = req.body;

    if (!newNiche || typeof newNiche !== "string") {
      return res
        .status(400)
        .json({ message: "New niche is required and must be a string." });
    }

    const updated = await BusinessProfile.findOneAndUpdate(
      { user: userId },
      { $addToSet: { targetNiche: newNiche.trim() } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Business profile not found." });
    }

    return res.status(200).json(updated);
  } catch (err) {
    console.error("Error adding targetNiche:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const deleteTargetNiche = async (req, res) => {
  try {
    const userId = req.user.id;
    const { niche } = req.body;

    if (!niche || typeof niche !== "string") {
      return res
        .status(400)
        .json({ message: "Niche name is required and must be a string." });
    }

    const updated = await BusinessProfile.findOneAndUpdate(
      { user: userId },
      { $pull: { targetNiche: niche.trim() } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Business profile not found." });
    }

    return res.status(200).json(updated);
  } catch (err) {
    console.error("Error deleting targetNiche:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const editTargetNiche = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldNiche, newNiche } = req.body;

    if (
      !oldNiche ||
      !newNiche ||
      typeof oldNiche !== "string" ||
      typeof newNiche !== "string"
    ) {
      return res.status(400).json({
        message:
          "Both old and new niche names are required and must be strings.",
      });
    }

    const profile = await BusinessProfile.findOne({ user: userId });
    if (!profile) {
      return res.status(404).json({ message: "Business profile not found." });
    }

    const index = profile.targetNiche.indexOf(oldNiche.trim());
    if (index === -1) {
      return res.status(404).json({ message: "Old niche not found." });
    }

    profile.targetNiche[index] = newNiche.trim();
    await profile.save();

    return res.status(200).json(profile);
  } catch (err) {
    console.error("Error editing targetNiche:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = {
  saveBusinessProfile,
  updateBusinessProfile,
  getBusinessProfile,
  saveCompanyAndIndustry,
  updateIndustryType,
  saveBusinessLocation,
  deleteEachBusinessLocationItem,
  editBusinessLocation,
  addTargetNiche,
  deleteTargetNiche,
  editTargetNiche
};
