const express = require("express");
const router = express.Router();
const { auth } = require("../../middlewares/auth");
const User = require("../../models/User");
const {
  getAnalyticsDataReporting,
  getActiveUsersLast30Minutes,
  getAnalyticsPropertyId,
  deleteAnalyticsPropertyId,
  saveAnalyticsPropertyId,
} = require("../../controllers/SocialMedia/googleAnalytics");

// Helper function to format date
function formatDate(dateString) {
  // Assuming dateString is in the format 'YYYYMMDD'
  const year = dateString.substring(0, 4);
  const month = dateString.substring(4, 6);
  const day = dateString.substring(6, 8);
  return `${day}-${month}`; 
}
// Middleware to simulate authenticated user (replace with actual auth middleware)
router.use(auth);

router.get("/reporting", async (req, res) => {
  try {
    const startDate = req.query.startDate || "7daysAgo";
    const endDate = req.query.endDate || "today";

    const userId = req.user.id;
    const user = await User.findById(userId);
    const propertyId = user.analyticsPropertyId;

    if (!user || !user.analyticsPropertyId) {
      return res.status(400).json({ error: "Property ID not found for user" });
    }
    const data = await getAnalyticsDataReporting(propertyId, startDate, endDate);

    // Initialize totals for all metrics
    let totalNewUsers = 0;
    let totalUsers = 0;
    let totalViews = 0;
    let totalSessions = 0;
    let totalViewsPerPerson = 0;
    let totalBounceRate = 0;
    let totalAvgSessionDuration = 0;
    let totalReturningUsers = 0;

    // Format data and calculate totals
    const formattedData = data.rows.map((row) => {
      const newUsers = parseInt(row.metricValues[0].value, 10);
      const users = parseInt(row.metricValues[1].value, 10);
      const views = parseInt(row.metricValues[2].value, 10);
      const sessions = parseInt(row.metricValues[3].value, 10);
      const viewsPerPerson = parseFloat(row.metricValues[4].value);
      const bounceRate = parseFloat(row.metricValues[5].value);
      const avgSessionDuration = parseFloat(row.metricValues[6].value);
      const returningUsers = users - newUsers;

      // Update totals
      totalNewUsers += newUsers;
      totalUsers += users;
      totalViews += views;
      totalSessions += sessions;
      totalViewsPerPerson += viewsPerPerson;
      totalBounceRate += bounceRate;
      totalAvgSessionDuration += avgSessionDuration;
      totalReturningUsers += returningUsers;

      return {
        date: formatDate(row.dimensionValues[0].value),
        newUsers,
        totalUsers: users,
        views,
        sessions,
        viewsPerPerson,
        bounceRate,
        avgSessionDuration,
        returningUsers,
      };
    });

    // Calculate averages for percentage-based metrics
    const avgBounceRate = totalBounceRate / data.rows.length;
    const avgViewsPerPerson = totalViewsPerPerson / data.rows.length;
    const avgSessionDuration = totalAvgSessionDuration / data.rows.length;

    // Create totals object
    const totals = {
      totalNewUsers,
      totalUsers,
      totalViews,
      totalSessions,
      avgViewsPerPerson,
      avgBounceRate,
      avgSessionDuration,
      totalReturningUsers,
    };

    res.json({ formattedData, totals });
  } catch (error) {
    console.error(
      "Error fetching analytics data:",
      error.response ? error.response.data : error.message
    );
    console.log(error , "google analytics data")
    res
      .status(error.response?.status || 500)
      .send(error.response?.data?.message || "Error fetching analytics data");
  }
});

//route -> active users in the last 30 minutes
router.get("/report/active-users/property-id", async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId); // Fetch user data securely
    const propertyId = user.analyticsPropertyId;

    if (!user || !user.analyticsPropertyId) {
      return res.status(400).json({ error: "Property ID not found for user" });
    }
    const data = await getActiveUsersLast30Minutes(propertyId);

    // Example: Format data for graphical representation
    const formattedData = data.rows.map((row) => ({
      city: row.dimensionValues[0].value,
      activeUsers: row.metricValues[0].value,
    }));

    res.json(formattedData);
  } catch (error) {
    console.error(
      "Error fetching active users data:",
      error.response ? error.response.data : error.message
    );
    res
      .status(error.response?.status || 500)
      .send(
        error.response?.data?.message || "Error fetching active users data"
      );
  }
});

router.get("/fetch/property-id", auth, getAnalyticsPropertyId);
router.delete("/delete/property-id", auth, deleteAnalyticsPropertyId);
router.post("/save/property-id", auth, saveAnalyticsPropertyId);

module.exports = router;
