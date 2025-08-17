const mongoose = require("mongoose");
const BillingPlans = require("../../models/BillingsPlans/BillingPlan");
const moment = require("moment");
const PackageModel = require("../../models/SuperAdminModel/PackageModel");
const Payment = require("../../models/BillingsPlans/PaymentModel");
const User = require("../../models/User");
const emailContent = require("../../mail/emailContent");
const mailSender = require("../../utils/mailSender");
const emailTemplate = require("../../mail/templates/emailTemplate");

exports.trialDateAndPaymentStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found please signup first",
      });
    }
    let billingPlan = await BillingPlans.findOne({ user: userId });
    if (!billingPlan) {
      const freeTrialEndDate = moment(user.createdAt).add(6, "days").toDate();
      billingPlan = new BillingPlans({
        user: userId,
        freeTrialEndDate,
        paymentStatus: false,
      });
      await billingPlan.save();
    }
    return res.status(200).json({
      success: true,
      message: "Trial date and payment status updated successfully",
    });
  } catch (error) {
    console.error("Error while saving Trial Date and Payment Status", error);
    return res.status(500).json({
      success: false,
      message: "Error while trail date creation in db",
    });
  }
};

exports.getBillingDetails = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the billing plan for the user
    const billingPlan = await BillingPlans.findOne({ user: userId });
    if (!billingPlan) {
      return res.status(404).json({
        success: false,
        message: "Billing plan not found for the user",
      });
    }

    const formattedEndDate = new Date(
      billingPlan.freeTrialEndDate
    ).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return res.status(200).json({
      success: true,
      data: {
        ...billingPlan.toObject(),
        freeTrialEndDateFormatted: formattedEndDate,
      },
    });
  } catch (error) {
    console.error("Error while fetching billing details:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// free plan 7 days
exports.createBillingPlanForNewUser = async (user) => {
  try {
    const basicPlan = await PackageModel.findOne({
      packageName: "Free Forever",
    });
    if (!basicPlan) {
      throw new Error("Basic package not found.");
    }

    const freeTrialEndDate = new Date(user.createdAt);
    freeTrialEndDate.setDate(
      freeTrialEndDate.getDate() + parseInt(basicPlan.validity)
    );

    const newBillingPlan = new BillingPlans({
      user: user._id,
      packageName: "Free Forever",
      activePlan: "Free Forever",
      freeTrialEndDate: freeTrialEndDate,
      paymentDueDate: freeTrialEndDate,
      planExpiryDate: freeTrialEndDate,
      paymentStatus: false,
    });

    const result = await newBillingPlan.save();
    console.log(result, "result of billing plans");

    // Step 2: Create Payment Entry for the User
    const newPayment = new Payment({
      userId: user._id,
      paymentAmount: "0",
      planName: "Free Forever",
      paymentDate: null,
      planStart: user.createdAt,
      paymentDueDate: freeTrialEndDate,
      paymentStatus: "Unpaid",
    });

    const paymentResult = await newPayment.save();
    console.log("Payment Entry Created:", paymentResult);
  } catch (error) {
    console.log(error, "error while creating BillingPlan entry For New User");
  }
};

//function >>>>  which manually update the billing and plans db when user make payment using some other method from superadmin
exports.updateBillingPlanDetailsByAdmin = async (req, res) => {
  try {
    const { billingPlanId, userId } = req.params;
    const { packageName } = req.body.packageName || req.body;

    const User = require("../../models/User");
    // Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    // Find the billing plan by ID
    const billingPlan = await BillingPlans.findById({
      _id: billingPlanId,
      user: userId,
    });
    if (!billingPlan) {
      return res.status(404).json({
        success: false,
        message: "Billing plan not found for this user",
      });
    }
    const packageDetails = await PackageModel.findOne({ packageName });
    if (!packageDetails) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }
    //get the validity period from the package details
    const validityDays = parseInt(packageDetails.validity, 10);

    // Get the current date
    const activationDate = new Date();

    // Update the billing plan
    billingPlan.paymentStatus = true;
    billingPlan.paymentDate = activationDate;
    billingPlan.packageName = packageName;
    billingPlan.activePlan = packageName;
    billingPlan.paymentDueDate = new Date(
      activationDate.getTime() + validityDays * 24 * 60 * 60 * 1000
    ); // Add 30 days

    await billingPlan.save();

    // Find and update the user to set accountStatus to 'Active'

    const user = await User.findById(userId);
    if (!user) {
      console.log("User not found with ID:", userId);
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.accountStatus = "Active";
    await user.save();

    // Simulate the payment entry

    const paymentDate = new Date();

    // Create a payment entry in the database
    const newPayment = new Payment({
      userId: user.id,
      payment_id: "Manual",
      paymentAmount: "0",
      paymentDate,
      paymentStatus: "Paid",
      planStart: activationDate,
      paymentDueDate: billingPlan.paymentDueDate,
      planName: packageName,
    });

    await newPayment.save();

    // Get email content from emailContent.js paymentConfirmationEmail
    const paymentEmail = emailContent.paymentConfirmationEmail; // Get the email template object
    const emailBodyContent = paymentEmail.body(
      user.firstname,
      user.lastname,
      newPayment.planName,
      newPayment.paymentAmount,
      "USD", //newPaymentpaypal_feecurrency
      newPayment.paymentDate,
      newPayment.paymentDueDate
    );

    const emailBody = emailTemplate(paymentEmail.title, emailBodyContent);

    try {
      await mailSender(user.email, paymentEmail.title, emailBody);
    } catch (emailError) {
      console.log(
        "Failed to send payment confirmation email:",
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Billing plan and user's accountStatus updated successfully",
      data: { billingPlan, user },
    });
  } catch (error) {
    console.error("Error while updating billing plan:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// exports.updateBillAndPaymentStatus = async (req, res) => {
//   try {
//     const User = require("../../models/User");
//     const PackageModel = require("../../models/SuperAdminModel/PackageModel");
//     const BillingPlans = require("../../models/BillingsPlans/BillingPlan");
//     //const Payment = require("../../models/BillingsPlans/PaymentModel");

//     const { packageName, paymentDate } = req.body;
//     const formattedPaymentDate = new Date(paymentDate);

//     const user = await User.findById(req.user.id);
//     if (!user) {
//       return res.status(404).json({ message: "User not found." });
//     }

//     const selectedPackage = await PackageModel.findOne({ packageName });
//     if (!selectedPackage) {
//       return res
//         .status(404)
//         .json({ message: "Selected package details not found." });
//     }
//     const packageAmount = selectedPackage.packagePrice;
//     const packageValidityDays = parseInt(selectedPackage.validity);

//     const existingBillingPlan = await BillingPlans.findOne({ user: user._id });

//     let activePlanName;
//     let newPaymentDueDate;
//     let newPlanStartDate;


//     if (
//       existingBillingPlan &&
//       new Date(existingBillingPlan.paymentDueDate) > formattedPaymentDate
//     ) {
//       // If payment is made before the previous plan expires, save the active plan name
//       activePlanName = existingBillingPlan.packageName;
//       newPaymentDueDate = new Date(existingBillingPlan.paymentDueDate);
//     } else {
//       // activePlanName = "Free Forever";
//       activePlanName = packageName;
//       newPaymentDueDate = new Date(formattedPaymentDate);
//     }


//     if (!newPlanStartDate || isNaN(newPlanStartDate.getTime())) {
//       return res.status(500).json({
//         message: "Calculated plan start date is invalid.",
//         error: "Invalid newPlanStartDate",
//       });
//     }


//     newPaymentDueDate = new Date(newPlanStartDate);
//     newPaymentDueDate.setDate(
//       newPaymentDueDate.getDate() + packageValidityDays
//     );

//     if (isNaN(newPaymentDueDate.getTime())) {
//       return res.status(500).json({
//         message: "Calculated payment due date is invalid.",
//         error: "Invalid newPaymentDueDate",
//       });
//     }
//     console.log("newPlanStartDate:", newPlanStartDate);
//     console.log("newPaymentDueDate:", newPaymentDueDate);

//     // Set the new planStart date as the paymentDueDate of the previous plan (i.e., the end date of the previous plan)
//     //  const newPlanStartDate = existingBillingPlan.paymentDueDate;

//     const updatedUser = await User.findOneAndUpdate(
//       { _id: user._id },
//       { accountStatus: "Active" },
//       { new: true }
//     ).catch((err) => {
//       console.error("Error updating user:", err);
//       throw err;
//     });

//     if (!updatedUser) {
//       return res
//         .status(500)
//         .json({ message: "Failed to update user account status." });
//     }

//     const updatedBillingPlanEntry = await BillingPlans.findOneAndUpdate(
//       { user: user._id },
//       {
//         packageName: packageName,
//         paymentDueDate: newPaymentDueDate,
//         paymentStatus: true,
//         paymentDate: formattedPaymentDate,
//         activePlan: activePlanName,
//         planStart: newPlanStartDate,
//       },
//       { new: true, upsert: true }
//     ).catch((err) => {
//       console.error("Error updating billing plan:", err);
//       throw err;
//     });

//     return res.status(200).json({
//       message: "Billing plan and account status updated successfully.",
//       billingPlan: updatedBillingPlanEntry,
//       planStart: newPlanStartDate,
//       paymentDueDate: newPaymentDueDate,
//     });
//   } catch (error) {
//     console.error("Error occurred:", error);
//     return res
//       .status(500)
//       .json({ message: "An error occurred.", error: error.message });
//   }
// };


exports.updateBillAndPaymentStatus = async (req, res) => {
  try {
    const User = require("../../models/User");
    const PackageModel = require("../../models/SuperAdminModel/PackageModel");
    const BillingPlans = require("../../models/BillingsPlans/BillingPlan");

    const { packageName, paymentDate } = req.body;
    const formattedPaymentDate = new Date(paymentDate);

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const selectedPackage = await PackageModel.findOne({ packageName });
    if (!selectedPackage) {
      return res
        .status(404)
        .json({ message: "Selected package details not found." });
    }

    const packageAmount = selectedPackage.packagePrice;
    const packageValidityDays = parseInt(selectedPackage.validity);

    const existingBillingPlan = await BillingPlans.findOne({ user: user._id });

    let activePlanName;
    let newPaymentDueDate;
    let newPlanStartDate;

    // 🔥 FIXED: Robust check for valid existing paymentDueDate
    const hasValidPreviousDueDate =
      existingBillingPlan &&
      existingBillingPlan.paymentDueDate &&
      !isNaN(new Date(existingBillingPlan.paymentDueDate).getTime());

    if (hasValidPreviousDueDate) {
      const previousDueDate = new Date(existingBillingPlan.paymentDueDate);

      if (previousDueDate > formattedPaymentDate) {
        activePlanName = existingBillingPlan.packageName;
        newPlanStartDate = previousDueDate; // 🔥 FIXED
      } else {
        activePlanName = packageName;
        newPlanStartDate = formattedPaymentDate; // 🔥 FIXED
      }
    } else {
      activePlanName = packageName;
      newPlanStartDate = formattedPaymentDate; // 🔥 FIXED
    }

    // 🔥 FIXED: Ensure newPlanStartDate is valid
    if (!newPlanStartDate || isNaN(newPlanStartDate.getTime())) {
      console.error("❌ Invalid newPlanStartDate:", newPlanStartDate);
      return res.status(500).json({
        message: "Calculated plan start date is invalid.",
        error: "Invalid newPlanStartDate",
      });
    }

    newPaymentDueDate = new Date(newPlanStartDate); // 🔥 FIXED
    newPaymentDueDate.setDate(
      newPaymentDueDate.getDate() + packageValidityDays
    );

    if (isNaN(newPaymentDueDate.getTime())) {
      return res.status(500).json({
        message: "Calculated payment due date is invalid.",
        error: "Invalid newPaymentDueDate",
      });
    }

  

    const updatedUser = await User.findOneAndUpdate(
      { _id: user._id },
      { accountStatus: "Active" },
      { new: true }
    ).catch((err) => {
      console.error("Error updating user:", err);
      throw err;
    });

    if (!updatedUser) {
      return res
        .status(500)
        .json({ message: "Failed to update user account status." });
    }

    const updatedBillingPlanEntry = await BillingPlans.findOneAndUpdate(
      { user: user._id },
      {
        packageName: packageName,
        paymentDueDate: newPaymentDueDate,
        paymentStatus: true,
        paymentDate: formattedPaymentDate,
        activePlan: activePlanName,
        planStart: newPlanStartDate,
      },
      { new: true, upsert: true }
    ).catch((err) => {
      console.error("Error updating billing plan:", err);
      throw err;
    });

    return res.status(200).json({
      message: "Billing plan and account status updated successfully.",
      billingPlan: updatedBillingPlanEntry,
      planStart: newPlanStartDate,
      paymentDueDate: newPaymentDueDate,
    });
  } catch (error) {
    console.error("Error occurred:", error);
    return res
      .status(500)
      .json({ message: "An error occurred.", error: error.message });
  }
};
