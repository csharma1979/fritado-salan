const express = require("express");
const router = express.Router();
const { auth } = require("../../middlewares/auth");

const {
  upload,
  createFolder,
  uploadContactsCSV,
  getFoldersAndContact,
  saveManualContact,
  scheduleCampaign,
  toggleCampaignStatus,
  countContactsByCampaignFolders,
} = require("../../controllers/LeadFlow/ContactController");

router.post("/create-folder", auth, createFolder);

router.post("/upload-contacts", auth, upload.single("file"), uploadContactsCSV);

router.get("/fetch/folders-contacts", auth, getFoldersAndContact);

router.post("/save/folder-contact", auth, saveManualContact);

router.post("/schedule/campaign/email-automation", auth, scheduleCampaign);

router.patch("/toggle/schedule-status", auth, toggleCampaignStatus);

router.get("/count-contacts/:campaignId", countContactsByCampaignFolders);

module.exports = router;
