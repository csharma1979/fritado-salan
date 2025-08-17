const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("../models/User");
const BillingPlans = require("../models/BillingsPlans/BillingPlan");

//auth middleware
exports.auth = async (req, res, next) => {
  try {
    //req.cookies.token ||
    const token =
      req.cookies.token ||
      req.body.token ||
      req.header("Authorization")?.replace("Bearer ", "");

    
    //if token missing, then return response
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "TOken is missing",
      });
    }

    //verify the token
    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decode;
    } catch (err) {
      //verification - issue
      return res.status(401).json({
        success: false,
        message: "token is invalid",
      });
    }
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({
      success: false,
      message: "Something went wrong while validating the token",
    });
  }
};

exports.checkAndUpdatePlanStatus = async () => {
  try {
    const users = await User.find();
    const currentDate = new Date();

    for (const user of users) {
      const userId = user._id;
      const billingPlan = await BillingPlans.findOne({ user: userId });

      if (!billingPlan) {
        console.log(`No billing plan found for user ${userId}.`);
        continue;
      }

      const paymentDueDate = new Date(billingPlan.paymentDueDate);
      const paymentDate = billingPlan.paymentDate
        ? new Date(billingPlan.paymentDate)
        : null;
      const freeTrialEndDate = billingPlan.freeTrialEndDate
        ? new Date(billingPlan.freeTrialEndDate)
        : null;

      let updatedActivePlan = billingPlan.activePlan;

      // Determine the active plan
      if (paymentDate && paymentDate <= currentDate) {
        updatedActivePlan = billingPlan.packageName;
      } else if (freeTrialEndDate && currentDate <= freeTrialEndDate) {
        updatedActivePlan = "Free Forever";
      } else {
        updatedActivePlan = "Free Forever";
      }

      // Update accountStatus based on paymentDueDate
      let updatedAccountStatus = user.accountStatus;
      if (paymentDueDate < currentDate && user.accountStatus !== "Inactive") {
        updatedAccountStatus = "Inactive";
      } else if (
        paymentDueDate >= currentDate &&
        user.accountStatus !== "Active"
      ) {
        updatedAccountStatus = "Active";
      }

      // Update the Billing Plan if needed
      if (updatedActivePlan !== billingPlan.activePlan) {
        billingPlan.activePlan = updatedActivePlan;
        await billingPlan.save();
        console.log(
          `Updated active plan for user ${userId} to ${updatedActivePlan}.`
        );
      }

      // Update the User account status if needed
      if (updatedAccountStatus !== user.accountStatus) {
        user.accountStatus = updatedAccountStatus;
        await user.save();
        console.log(
          `Updated account status for user ${userId} to ${updatedAccountStatus}.`
        );
      }
    }
  } catch (error) {
    console.error("Error in checkAndUpdatePlanStatus function:", error);
  }
};
