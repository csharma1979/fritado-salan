const multer = require("multer");
const csv = require("csv-parser");
const streamifier = require("streamifier");
const Contact = require("../../models/Lead/ContactModel");
const User = require("../../models/User");
const Campaign = require("../../models/Lead/CampaignModel");

const createFolder = async (req, res) => {
  try {
    const { folderName } = req.body;
    const userId = req.user.id;

    if (!folderName) {
      return res
        .status(400)
        .json({ success: false, message: "Folder name is required" });
    }

    // Check if the folder already exists for the same user
    const exists = await Contact.findOne({
      userId: userId,
      folderName,
      sourceType: "contactUpload",
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Folder with the same name already exists for this user",
      });
    }

    const newFolder = new Contact({
      userId: userId,
      folderName,
      sourceType: "contactUpload",
      contacts: [],
    });

    await newFolder.save();

    return res.status(201).json({
      success: true,
      message: "Folder created",
      folder: newFolder,
    });
  } catch (error) {
    console.error("Error while saving folder name in DB", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const saveManualContact = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      firstName,
      lastName,
      email,
      sms,
      landlineNumber,
      whatsapp,
      company,
      businessDomain,
      address,
      folderName,
    } = req.body;

    if (!userId || !folderName) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // Find the existing folder with sourceType 'contactUpload'
    const folder = await Contact.findOne({
      userId,
      folderName,
      sourceType: "contactUpload",
    });

    if (!folder) {
      return res.status(404).json({ message: "Contact folder not found" });
    }

    // Add new contact
    folder.contacts.push({
      email: email.toLowerCase().trim(),
      firstName: firstName ? firstName.trim() : "",
      lastName: lastName ? lastName.trim() : "",
      sms: sms ? sms.trim() : "",
      landlineNumber: landlineNumber ? landlineNumber.trim() : "",
      whatsapp: whatsapp ? whatsapp.trim() : "",
      company: company ? company.trim() : "",
      businessDomain: businessDomain ? businessDomain.trim() : "",
      address: address ? address.trim() : "",
    });

    await folder.save();

    return res
      .status(201)
      .json({ message: "Contact saved successfully", folder });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to save contact", error: error.message });
  }
};

const scheduleCampaign = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignName, folderName, sendDate, sendTime } = req.body;

    const sendDateTime = new Date(`${sendDate}T${sendTime}`);
    if (isNaN(sendDateTime.getTime())) {
      return res.status(400).json({ message: "Invalid date/time" });
    }

    const campaign = await Campaign.findOne({
      user: userId,
      campaignName: campaignName,
    });

    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    campaign.schedule = {
      isScheduled: true,
      sendTime: sendDateTime,
      status: "Start",
    };
    await campaign.save();
    const folder = await Contact.findOne({
      userId: userId,
      folderName: folderName,
    });

    if (!folder) {
      return res
        .status(404)
        .json({ message: `Folder "${folderName}" not found` });
    }

    folder.schedule = {
      isScheduled: true,
      sendTime: sendDateTime,
      status: "Start",
    };
    folder.campaign = campaign._id;
    await folder.save();

    res.status(200).json({ message: "Campaign scheduled", campaign, folder });
  } catch (error) {
    console.error("Schedule error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const toggleCampaignStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { campaignId } = req.body;

    const campaign = await Campaign.findOne({ _id: campaignId, user: userId });

    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const folderToUpdate = campaign.campaignRecipientsLists;

    const updatedFolders = [];
    let updatedCampaignStatus = null;
    for (const folderName of folderToUpdate) {
      const folder = await Contact.findOne({ userId, folderName });

      if (!folder) {
        console.warn(`Folder not found: ${folderName}`);
        continue; // Skip if folder not found
      }

      //Toggle logic
      if (!folder.schedule) {
        folder.schedule = {
          status: "Stop",
        };
      } else {
        folder.schedule.status =
          folder.schedule.status === "Start" ? "Stop" : "Start";
      }
      await folder.save();
      updatedFolders.push({ folderName, newStatus: folder.schedule.status });
      updatedCampaignStatus = folder.schedule.status;
    }

    if (updatedCampaignStatus) {
      campaign.schedule = {
        ...campaign.schedule,
        status: updatedCampaignStatus,
      };
      await campaign.save();
    }

    return res.status(200).json({
      message: "Schedule statuses toggled",
      updated: updatedFolders,
      campaignScheduleStatus: campaign.schedule.status,
    });
  } catch (error) {
    console.error("Toggle error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const countContactsByCampaignFolders = async (req, res) => {
  try {
    const { campaignId } = req.params;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const folderNames = campaign.campaignRecipientsLists;

    const contactDocs = await Contact.find({
      folderName: { $in: folderNames },
    });

    const totalContacts = contactDocs.reduce(
      (acc, doc) => acc + (doc.contacts?.length || 0),
      0
    );

    return res.status(200).json({ totalContacts, folderNames });
  } catch (err) {
    console.error("Error counting contacts:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// === Multer setup for memory (no disk saving) ===



const storage = multer.memoryStorage();
const upload = multer({ storage });

// === Upload Contacts from CSV (In-Memory) ===
const uploadContactsCSV = async (req, res) => {
  try {
    const userId = req.user.id;
    const { folderName } = req.body;

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    const folder = await Contact.findOne({
      userId,
      folderName,
      sourceType: "contactUpload",
    });

    if (!folder) {
      return res.status(400).json({
        success: false,
        message: "Folder does not exist. Please create it first.",
      });
    }

    const contactsFromCSV = await parseContactsCSVBuffer(req.file.buffer);

    if (contactsFromCSV.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid contacts found in the file",
      });
    }

    // Get all existing emails from all folders
    const allFolders = await Contact.find({
      userId,
      sourceType: "contactUpload",
    });

    const allExistingEmails = new Set();
    allFolders.forEach((f) => {
      f.contacts.forEach((c) => {
        if (c.email) allExistingEmails.add(c.email.toLowerCase());
      });
    });

    // Filter out duplicates across all folders
    const uniqueNewContacts = [];
    const seenEmails = new Set();

    for (const contact of contactsFromCSV) {
      const email = contact.email?.toLowerCase();
      if (email && !seenEmails.has(email) && !allExistingEmails.has(email)) {
        seenEmails.add(email);
        uniqueNewContacts.push(contact);
      }
    }

    if (uniqueNewContacts.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All contacts already exist or are duplicates within the file",
      });
    }

    folder.contacts.push(...uniqueNewContacts);
    await folder.save();

    return res.status(201).json({
      success: true,
      message: "Contacts uploaded successfully",
      count: uniqueNewContacts.length,
    });
  } catch (error) {
    console.error("Error uploading contacts:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// === Helper: Parse CSV buffer to contact objects ===
function parseContactsCSVBuffer(buffer, userId, folderName) {
  return new Promise((resolve, reject) => {
    const contacts = [];

    streamifier
      .createReadStream(buffer)
      .pipe(csv())
      .on("data", (row) => {
        if (row.email) {
          contacts.push({
            email: row.email?.trim(),
            firstName: row.firstName?.trim() || "",
            lastName: row.lastName?.trim() || "",
            sms: row.sms?.trim() || "",
            landlineNumber: row["Landline number"]?.trim() || "",
            whatsapp: row.whatsapp?.trim() || "",
            company: row.company?.trim() || "",
            businessDomain: row["Business Domain"]?.trim() || "",
            address: row.address?.trim() || "",
          });
        }
      })
      .on("end", () => resolve(contacts))
      .on("error", (err) => reject(err));
  });
}

const getFoldersAndContact = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch all contact folders for the user with contacts array inside
    const folders = await Contact.find({
      userId: userId,
      sourceType: "contactUpload",
    }).select("-__v -createdAt -updatedAt"); // exclude fields you don't want

    return res.status(200).json({
      success: true,
      folders,
    });
  } catch (error) {
    console.error("Error fetching uploaded folders:", error);
    res.status(500).json({ success: false, message: "Failed to fetch data." });
  }
};

module.exports = {
  upload,
  createFolder,
  uploadContactsCSV,
  getFoldersAndContact,
  saveManualContact,
  scheduleCampaign,
  toggleCampaignStatus,
  countContactsByCampaignFolders,
};
