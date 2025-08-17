const express = require("express");
const router = express.Router();
const {
  saveCampaign,
  saveEmailSubject,
  savePrompt,
  getUserCampaigns,
  getCampaignData,
  saveEmailTemplate,
  getCampaignAndFoldersContacts,
  updateCampaignRecipients,

} = require("../../controllers/LeadFlow/CampaignController");

const { auth } = require("../../middlewares/auth");

router.post("/save/campaign-name", auth, saveCampaign);

router.put("/save/email-subject", auth, saveEmailSubject);

router.get("/get-campaigns", auth, getUserCampaigns);
router.put("/save/lead-ai-prompt", auth, savePrompt);
router.get("/get-campaign/:campaignId", auth, getCampaignData);

router.put("/save/email-template", auth, saveEmailTemplate);

router.get(
  "/fetch/campaign-contacts/folder-contacts",
  auth,
  getCampaignAndFoldersContacts
);

router.put("/save/:campaignId/recipients", auth, updateCampaignRecipients);



module.exports = router;
