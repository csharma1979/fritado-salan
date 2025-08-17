const express = require("express");
const router = express.Router();
const { auth } = require("../../middlewares/auth");

const {
  createLead,
  getAllLeadsForUser ,
  updateLead,
  deleteLead,
} = require("../../controllers/LeadFlow/LeadController");

const {
  saveLeadPrompt,
  getUserLeadPrompt,
  getLeadPromptById,
  updateLeadPrompt,
  deleteLeadPrompt,
} = require("../../controllers/LeadFlow/LeadPromptController");

router.post("/save-lead", createLead);
router.get("/get-all/user-lead",auth ,getAllLeadsForUser );
// router.get("/:id", getLeadById);
// router.put("/:id", updateLead);
// router.delete("/:id", deleteLead);

/********************************* Lead prompt routes *********************************** */
router.post("/save/lead-prompt", auth, saveLeadPrompt);
router.get("/get/user-lead-prompt", auth, getUserLeadPrompt);
router.delete("/delete/user-lead-prompt/:id", auth, deleteLeadPrompt);
router.put("/update/user-lead-prompt/:id", auth, updateLeadPrompt);

module.exports = router;
