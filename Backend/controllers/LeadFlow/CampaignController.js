const Campaign = require("../../models/Lead/CampaignModel");
const ContactFolder = require("../../models/Lead/ContactModel");
const User = require("../../models/User");
const { Parser } = require("json2csv");
const { parse } = require("csv-parse/sync");
const { GoogleGenAI } = require("@google/genai");
const cron = require("node-cron");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

exports.saveCampaign = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignName } = req.body;

    // Validate request
    if (!campaignName || typeof campaignName !== "string") {
      return res.status(400).json({
        success: false,
        message: "Campaign name is required and must be a string.",
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Find last campaignId for this user
    const lastCampaign = await Campaign.findOne({ user: userId })
      .sort({ campaignId: -1 })
      .select("campaignId");

    const nextCampaignId = lastCampaign ? lastCampaign.campaignId + 1 : 1;

    const newCampaign = new Campaign({
      user: userId,
      campaignId: nextCampaignId,
      campaignName,
      emailSubject: "",
      prompt: "",
    });

    await newCampaign.save();

    return res.status(201).json({
      success: true,
      message: "Campaign saved successfully",
      data: newCampaign,
    });
  } catch (error) {
    console.error("Error saving campaign:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.updateCampaignRecipients = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId } = req.params;
    const { campaignRecipientsLists } = req.body;

    // Validate input
    if (!Array.isArray(campaignRecipientsLists)) {
      return res.status(400).json({
        success: false,
        message: "campaignRecipientsLists must be an array of strings.",
      });
    }

    // Find and update the campaign
    const updatedCampaign = await Campaign.findOneAndUpdate(
      { user: userId, _id: campaignId },
      { campaignRecipientsLists },
      { new: true }
    );

    if (!updatedCampaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Recipients list updated successfully.",
      data: updatedCampaign,
    });
  } catch (error) {
    console.error("Error updating recipients list:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


exports.saveEmailSubject = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId, emailSubject } = req.body;

    if (!campaignId || !emailSubject) {
      return res.status(400).json({
        success: false,
        message: "campaignId and emailSubject are required.",
      });
    }

    const campaign = await Campaign.findOne({ user: userId, _id: campaignId });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    campaign.emailSubject = emailSubject;
    await campaign.save();

    return res.status(200).json({
      success: true,
      message: "Email subject saved successfully.",
      data: campaign,
    });
  } catch (error) {
    console.error("Error saving email subject:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
};

exports.savePrompt = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId, prompt } = req.body;

    if (!campaignId || !prompt) {
      return res.status(400).json({
        success: false,
        message: "campaignId and prompt are required.",
      });
    }

    const campaign = await Campaign.findOne({ user: userId, _id: campaignId });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    campaign.prompt = prompt;
    await campaign.save();

    return res.status(200).json({
      success: true,
      message: "Prompt saved successfully.",
      data: campaign,
    });
  } catch (error) {
    console.error("Error saving prompt:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
};

exports.getUserCampaigns = async (req, res) => {
  try {
    const userId = req.user.id;

    const campaigns = await Campaign.find({ user: userId }).sort({
      campaignId: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Campaigns fetched successfully",
      data: campaigns,
    });
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

exports.getCampaignData = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId } = req.params;

    if (!campaignId) {
      return res.status(400).json({
        success: false,
        message: "campaignId is required.",
      });
    }

    const campaign = await Campaign.findOne({ user: userId, _id: campaignId });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: campaign.prompt || "",
      campaignName: campaign.campaignName,
      emailSubject: campaign.emailSubject,
      emailTemplate: campaign.emailTemplate,
      campaignRecipientsLists: campaign.campaignRecipientsLists,
      schedule: campaign.schedule,
    });
  } catch (error) {
    console.error("Error fetching prompt:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
};

exports.saveEmailTemplate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId, emailTemplate } = req.body;

    if (!campaignId || !emailTemplate) {
      return res.status(400).json({
        success: false,
        message: "campaignId and emailTemplate are required.",
      });
    }

    const campaign = await Campaign.findOne({ user: userId, _id: campaignId });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    campaign.emailTemplate = emailTemplate;
    await campaign.save();
    return res.status(200).json({
      success: true,
      message: "Prompt saved successfully.",
      data: campaign,
    });
  } catch (error) {
    console.error("Error saving prompt:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
};

exports.getCampaignAndFoldersContacts = async (req, res) => {
  try {
    const userId = req.user.id;

    const folders = await ContactFolder.find({
      userId: userId,
    });

    return res.status(200).json({
      success: true,
      folders,
    });
  } catch (error) {
    console.error("Error fetching campaigns contacts:", error);
    res.status(500).json({ success: false, message: "Failed to fetch data." });
  }
};

const generateContactsForCampaign = async (campaign) => {
  try {
    const prompt = campaign.prompt;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const resultText = response?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!resultText) {
      console.error("No text returned from Gemini.");
      return [];
    }

    // Clean up markdown CSV formatting
    const cleaned = resultText.replace(/```csv|```/g, "").trim();

    // Convert CSV string to JSON
    const records = parse(cleaned, {
      columns: true,
      skip_empty_lines: true,
    });

    console.log("Parsed CSV Records:\n", records);
    const contacts = records.map((record) => {
      const [firstName, ...lastNameParts] = record["Full Name"].split(" ");
      return {
        email: record["Email Address"],
        firstName,
        lastName: lastNameParts.join(" "),
        sms: record["Phone Number"],
        landlineNumber: record["Phone Number"],
        whatsapp: record["Phone Number"],
        company: record["Company"],
        businessDomain: record["Business Domain"],
        address: record["Address"],
      };
    });

    let contactFolder = await ContactFolder.findOne({
      userId: campaign.user,
      folderName: campaign.campaignName,
    });

    if (contactFolder) {
      contactFolder.contacts.push(...contacts);
    } else {
      contactFolder = new ContactFolder({
        userId: campaign.user,
        folderName: campaign.campaignName,
        sourceType: "campaign",
        contacts,
        campaignId: campaign.campaignId,
        campaignName: campaign.campaignName,
        company: campaign.company,
        businessDomain: campaign.businessDomain,
        address: campaign.address,
      });
    }

    await contactFolder.save();
    console.log(
      `✅ Contacts saved for campaign: ${campaign.campaignId}`,
      contactFolder
    );
  } catch (error) {
    console.error("Error generating lead data from Gemini API:", error.message);
    return [];
  }
};

const processCampaignById = async (campaignId) => {
  const campaign = await Campaign.findOne({ campaignId });
  if (!campaign) {
    throw new Error(`Campaign not found: ${campaignId}`);
  }
  await generateContactsForCampaign(campaign);
};

const generateCampaignContactData = async (req, res) => {
  try {
    const { campaignId } = req.params;
    await processCampaignById(campaignId);
    res.status(200).json({ message: "Campaign processed successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error.message });
  }
};

// cron.schedule("8 * * * *", async () => {
//   console.log("Cron job triggered: Starting lead generation.");
//   try {
//     const campaigns = await Campaign.find({});
//     for (const campaign of campaigns) {
//       try {
//         await generateContactsForCampaign(campaign);
//       } catch (err) {
//         console.error(
//           `❌ Error processing campaign ${campaign.campaignId}:`,
//           err.message
//         );
//       }
//     }
//     console.log("✅ All campaigns processed.");
//   } catch (err) {
//     console.error("❌ Cron job error:", err.message);
//   }
// });
