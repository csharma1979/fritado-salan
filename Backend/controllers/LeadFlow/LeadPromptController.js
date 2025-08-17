const LeadPromptModel = require("../../models/Lead/LeadPromptModel");
const User = require("../../models/User");



exports.saveLeadPrompt = async (req, res) => {
  try {
    const userId = req.user.id;
    const { leadPrompt } = req.body;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!leadPrompt) {
      return res.status(404).json({
        success: false,
        message: "Lead prompt is required",
      });
    }

    const newLeadPrompt = new LeadPromptModel({
      user: user._id,
      leadPrompt: leadPrompt,
    });
    await newLeadPrompt.save();

    return res.status(201).json({
      success: true,
      message: "Lead Prompt saved successfully",
      data: newLeadPrompt,
    });
  } catch (error) {
    console.error("Error creating prompt:", error);
    return res
      .status(500)
      .json({ message: "Server Error while saving lead prompt" });
  }
};

// Get all prompts for a user
exports.getUserLeadPrompt = async (req, res) => {
  try {
    const userId = req.user.id;

    const leadPrompt = await LeadPromptModel.find({ user: userId }).sort({
      createdAt: -1,
    });
    return res.status(200).json({
      success: true,
      leadPrompt,
    });
  } catch (error) {
    console.error("Error while fetching user's lead prompt", error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

// Get a specific prompt by ID - use when there is more than 1 prompt for single
exports.getLeadPromptById = async (req, res) => {
  try {
    const prompt = await LeadPromptModel.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!prompt) {
      return res.status(404).json({ message: "Prompt not found" });
    }

    res.status(200).json(prompt);
  } catch (error) {
    console.error("Error fetching prompt:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.updateLeadPrompt = async (req, res) => {
  try {
    const { leadPrompt } = req.body;

    const userLeadPrompt = await LeadPromptModel.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!userLeadPrompt) {
      return res.status(404).json({ message: "Prompt not found" });
    }

    if (leadPrompt) {
      LeadPromptModel.leadPrompt = leadPrompt;
    }

    const updatedPrompt = await prompt.save();
    return res.status(200).json(updatedPrompt);
  } catch (error) {
    console.error("Error updating prompt:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

exports.deleteLeadPrompt = async (req, res) => {
  try {
    const leadPrompt = await LeadPromptModel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!leadPrompt) {
      return res.status(404).json({ message: "Prompt not found" });
    }

    res.status(200).json({ message: "Prompt deleted successfully" });
  } catch (error) {
    console.error("Error deleting prompt:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
