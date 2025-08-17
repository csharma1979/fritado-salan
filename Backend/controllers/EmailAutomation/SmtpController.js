const SmtpConfig = require("../../models/Email/smtpModel");
const { encrypt } = require("../../utils/encrypt");
const Lead = require("../../models/Lead/LeadModel");
const cron = require("node-cron");
const { sendEmail } = require("../../utils/emailService");
const { mongoose } = require("mongoose");
const getFritadoEmailTemplate = require("../../utils/EmailserviceTemplate/fritadoPitch");
const User = require("../../models/User");
const Contact = require("../../models/Lead/ContactModel");
const Campaign = require("../../models/Lead/CampaignModel");

exports.saveSmtpConfig = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      smtpHost,
      smtpPort,
      apiKey,
      provider,
      isActive = false,
    } = req.body;

    const userId = req.user.id;

    const newConfig = {
      userId,
      email,
      provider,
      isActive,
    };

    if (provider === "SMTP/IMAP") {
      newConfig.firstName = firstName;
      newConfig.lastName = lastName;
      newConfig.encryptedPassword = encrypt(password);
      newConfig.smtpHost = smtpHost;
      newConfig.smtpPort = smtpPort;
    } else if (provider === "brevo") {
      newConfig.apiKey = apiKey;
    } else {
      return res.status(400).json({ error: "Invalid provider type" });
    }

    if (isActive) {
      await SmtpConfig.updateMany({ userId }, { isActive: false });
    }

    const config = new SmtpConfig(newConfig);
    await config.save();

    res.status(200).json({
      message: `${provider.toUpperCase()} config saved successfully.`,
      config,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.setActiveEmailConfig = async (req, res) => {
  try {
    const userId = req.user.id;
    const { configId } = req.body;

    await SmtpConfig.updateMany({ userId }, { isActive: false });
    const updated = await SmtpConfig.findByIdAndUpdate(
      configId,
      { isActive: true },
      { new: true }
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Config not found" });
    }

    res.status(200).json({
      success: true,
      message: "Active config updated",
      config: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deactivateAllConfigs = async (req, res) => {
  try {
    const userId = req.user.id;

    await SmtpConfig.updateMany({ userId }, { isActive: false });

    res.status(200).json({
      success: true,
      message: "All SMTP configurations have been deactivated.",
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getActiveEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    const userActiveEmail = await SmtpConfig.findOne({
      userId: userId,
      isActive: true,
    }).select("firstName lastName email");

    return res.status(200).json({
      success: true,
      userActiveEmail,
    });
  } catch (error) {
    console.error("Interanl server error", 500);
    return res.status(500).json({
      success: false,
      message: "Error while fetching user's active email",
    });
  }
};

exports.getEmailConnectionConfigs = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    const emailConfigs = await SmtpConfig.find({ userId }).exec();

    if (!emailConfigs) {
      return res.status(404).json({
        success: false,
        message: `No email configs found for this ${userId}`,
      });
    }
    return res.status(200).json({
      success: true,
      data: emailConfigs,
      message: `Email configs found for this user ${userId}`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error while fetching email connection data from db",
    });
  }
};

exports.deleteuserEmailConfigs = async (req, res) => {
  try {
    const userId = req.user.id;
    const { configId } = req.body;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    if (!configId) {
      return res
        .status(400)
        .json({ success: false, message: "Config ID is required" });
    }

    const config = await SmtpConfig.findOne({ _id: configId, userId });

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "Config not found or not authorized",
      });
    }

    await SmtpConfig.deleteOne({ _id: configId });

    res.status(200).json({
      success: true,
      message: "Configuration deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.sendTestCampaignEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId, recipientEmail } = req.body;

    if (!campaignId || !recipientEmail) {
      return res
        .status(400)
        .json({ message: "campaignId and recipientEmail are required" });
    }

    const campaign = await Campaign.findOne({ user: userId, _id: campaignId });
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const smtpUser = await SmtpConfig.findOne({
      userId: campaign.user,
      isActive: true,
    });
    if (!smtpUser) {
      return res
        .status(404)
        .json({ message: "Active SMTP config not found for this user" });
    }

    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const hardcodedReplacements = {
      "[Client Name]": "Test Client",
      "[Your Name]": "Test Sender",
      "[Your Title]": "Campaign Tester",
      "[Apna Pandit Website]": "https://fritado.com",
      "[Your Phone Number]": "+91 974-115-6389",
    };

    let finalHtml = campaign.emailTemplate;

    for (const [placeholder, value] of Object.entries(hardcodedReplacements)) {
      const escapedKey = placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedKey, "g");
      finalHtml = finalHtml.replace(regex, value);
    }

    // Append dynamic test message at the top
    finalHtml =
      `<p><strong>This is a test email - ${currentDate}</strong></p>\n\n` +
      finalHtml;

    await sendEmail(
      smtpUser,
      recipientEmail,
      `[TEST] ${campaign.emailSubject || "No Subject"}`,
      finalHtml
    );

    res.status(200).json({ message: "Test email sent successfully" });
  } catch (err) {
    console.error("❌ Error sending test email:", err.message);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
};


const runScheduledCampaignJob = async () => {
  const currentTime = new Date();
  const smtpUsers = await SmtpConfig.find({ isActive: true });

  console.log(`📬 Found ${smtpUsers.length} SMTP users.`);

  for (const smtpUser of smtpUsers) {
    try {
      const userObjectId = new mongoose.Types.ObjectId(smtpUser.userId);

      const campaigns = await Campaign.find({
        user: userObjectId,
        "schedule.isScheduled": true,
        "schedule.sendTime": { $lte: currentTime },
        "schedule.status": "Start",
      });

      if (!campaigns.length) {
        console.log(
          `📭 No scheduled campaigns due for user ${smtpUser.userId}.`
        );
        continue;
      }

      for (const campaign of campaigns) {
        const { campaignRecipientsLists, emailSubject, emailTemplate } =
          campaign;

        if (!campaignRecipientsLists.length) {
          console.log(`⚠️ Campaign ${campaign._id} has no recipients.`);
          continue;
        }

        let sentAny = false;

        for (const folderName of campaignRecipientsLists) {
          const contactList = await Contact.findOne({
            folderName: folderName,
            userId: userObjectId,
          });

          if (!contactList || !contactList.contacts.length) {
            console.log(`⚠️ No contacts found in list ${listId}`);
            continue;
          }

          const validContacts = contactList.contacts.filter((contact) =>
            /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/.test(
              contact.email
            )
          );

          // Only send to ONE contact every 5 minutes per user
          const contact = validContacts[0];
          if (!contact) {
            console.log(`⚠️ No valid emails in folder: ${folderName}`);
            continue;
          }

          console.log(`📨 Sending campaign email to: ${contact.email}`);

          // Placeholder replacement
          const replacements = {
            "[Client Name]":
              `${contact.firstName || ""} ${contact.lastName || ""}`.trim() ||
              "Valued Customer",
            "[Your Name]": "Your Name", // Can be dynamic
            "[Your Title]": "Your Title",
            "[Apna Pandit Website]": "https://apnapandit.com",
            "[Your Phone Number]": "+1 (123) 456-7890",
          };

          let html = emailTemplate;
          for (const [placeholder, value] of Object.entries(replacements)) {
            const regex = new RegExp(
              placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
              "g"
            );
            html = html.replace(regex, value);
          }

          await sendEmail(
            smtpUser,
            contact.email,
            emailSubject || "No Subject",
            html
          );

          console.log(`✅ Email sent to ${contact.email}`);
          sentAny = true;

          // Only send one email per 5-minute batch
          break;
        }

        if (sentAny) {
          
          console.log(`⏳ Campaign ${campaign._id} will resume in next batch.`);
        } else {
          console.log(`✅ Campaign ${campaign._id} marked as sent.`);
        }
      }
    } catch (err) {
      console.error(
        `❌ Error processing SMTP user ${smtpUser.userId}:`,
        err.message
      );
    }
  }
};

// cron.schedule("*/5 * * * *", async () => {
//   console.log("⏰ Cron job triggered: Checking for scheduled campaigns...");
//   await runScheduledCampaignJob();
// });
