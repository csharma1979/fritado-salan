const express = require("express");
const router = express.Router();
const {
  saveSmtpConfig,
  getEmailConnectionConfigs,
  setActiveEmailConfig ,
  deleteuserEmailConfigs , 
  deactivateAllConfigs ,
  getActiveEmail ,
  sendTestCampaignEmail 
} = require("../../controllers/EmailAutomation/SmtpController");
const { auth } = require("../../middlewares/auth");

// You should add auth middleware here to get req.user._id
router.post("/smtp/save-smtp-config", auth, saveSmtpConfig);
router.get('/fetch/email-configs' , auth , getEmailConnectionConfigs)
router.post('/activate-email' , auth ,setActiveEmailConfig )
router.delete('/delete/user-email-configs' , auth , deleteuserEmailConfigs )
router.post("/deactivate/email-configs", auth, deactivateAllConfigs);
router.get('/get/active-email' , auth , getActiveEmail)


router.post('/send/test-email' , auth , sendTestCampaignEmail)



module.exports = router;
