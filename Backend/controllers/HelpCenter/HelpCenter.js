const express = require("express");
const router = express.Router();
const mailSender = require("../../utils/mailSender");
const emailTemplate = require("../../mail/templates/emailTemplate");
const emailContent = require("../../mail/emailContent");

// Endpoint to handle message sending
exports.helpCenterquery = async (req, res) => {
  try {
    const { message, user } = req.body;
    const { firstname, lastname, userId } = user;

    const emailBodyContent = emailContent.helpCenterEmail.body(
      firstname,
      lastname,
      userId,
      message
    );
    const emailBody = emailTemplate("Help Center Message", emailBodyContent);

    // Send email to support team
    await mailSender("support@fritado.com", "Help Center Message", emailBody);
    res.status(200).json({
      success: true,
      message: "Help center message sent successfully!",
    });
  } catch (error) {
    console.error("Failed to send help center message:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to send help center message",
      error: error.message,
    });
  }
};
