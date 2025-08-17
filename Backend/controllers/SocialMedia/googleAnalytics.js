const { google } = require("googleapis");
const path = require("path");
const User = require("../../models/User");


// Path to your service account JSON key file
const keyFilePath = path.join(
  __dirname,
  process.env.GOOGLE_ANALYTICS_CREDENTIALS
);

const scopes = "https://www.googleapis.com/auth/analytics.readonly";
//"../../analyticsConfig/service_account_key.json"
// Create an instance of GoogleAuth
const auth = new google.auth.GoogleAuth({
  keyFile: keyFilePath,
  scopes: scopes,
});

// Function to get analytics data
async function getAnalyticsDataReporting(propertyId, startDate, endDate) {
  const client = await auth.getClient();
  const analytics = google.analyticsdata({
    version: "v1beta",
    auth: client,
  });
  
  const response = await analytics.properties.runReport({
    property: `properties/${propertyId}`,
    requestBody: {
      dateRanges: [{ startDate, endDate }],
      dimensions: [
        { name: "date" } 
      ],

      metrics: [
        { name: "newUsers" },
        { name: "totalUsers" },
        { name: "screenPageViews" }, // Total views (for screen page views)
        { name: "sessions" }, // Number of sessions
        { name: "screenPageViewsPerSession" }, // Views per person (average page views per session)
        { name: "bounceRate" },              // Bounce rate
        { name: "averageSessionDuration" },  // Average session duration
      ],
    },
  });

  return response.data;
}


// Function to get active users in the last 30 minutes
async function getActiveUsersLast30Minutes(propertyId) {
  const client = await auth.getClient();
  const analytics = google.analyticsdata({
    version: "v1beta",
    auth: client,
  });

  const response = await analytics.properties.runRealtimeReport({
    property: `properties/${propertyId}`,
    requestBody: {
      dimensions: [{ name: "city" },{ name: "date" }],
      metrics: [{ name: "activeUsers" }],
    },
  });

  return response.data;
}

//taking user's google analytics property id from frontend and saving/updating in USER database
const saveAnalyticsPropertyId = async (req, res) => {
  try {
    const { propertyId } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if (!propertyId) {
      return res.status(404).json({
        success: false,
        message: "Property Id is required",
      });
    }
    // Check if the property ID is already associated with another user
    const existingUserWithPropertyId = await User.findOne({
      analyticsPropertyId: propertyId,
    });
    if (
      existingUserWithPropertyId &&
      existingUserWithPropertyId._id.toString() !== userId
    ) {
      return res.status(400).json({
        success: false,
        message: "This Property Id is already assigned to another user",
      });
    }
    // Save the unique property ID to the user's record
    user.analyticsPropertyId = propertyId;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Property ID saved successfully",
      data: user,
    });
  } catch (error) {
    console.log(error, "");
    return res.status(500).json({
      success: false,
      message: "Internal server error in saving google analytics property Id",
    });
  }
};

//fetch user's propertyId from db
const getAnalyticsPropertyId = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("analyticsPropertyId");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Return the propertyId if it exists
    return res.status(200).json({
      success: true,
      propertyId: user.analyticsPropertyId,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error in fetching Google Analytics Property Id",
    });
  }
};

//delete user's propertId from db
const deleteAnalyticsPropertyId = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the user by ID
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if the user has an analyticsPropertyId
    if (!user.analyticsPropertyId) {
      return res.status(400).json({
        success: false,
        message: "No Property Id found to delete",
      });
    }

    // Remove the analyticsPropertyId from the user
    user.analyticsPropertyId = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Property Id deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error in deleting Google Analytics Property Id",
    });
  }
};

module.exports = {
  getAnalyticsDataReporting,
  getActiveUsersLast30Minutes,
  deleteAnalyticsPropertyId,
  getAnalyticsPropertyId,
  saveAnalyticsPropertyId,
};
