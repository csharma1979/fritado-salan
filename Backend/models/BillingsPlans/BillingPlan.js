const mongoose = require("mongoose");

const billingPlansSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  freeTrialEndDate: {
    type: Date,
  },
  paymentDate: {
    type: Date,
  },
  packageName: {
    type: String,
    default: "Free Forever",
  },
  
  paymentDueDate: {
    type: Date,
  },
  paymentStatus: {
    type: Boolean,
  },
  activePlan: { type: String, required: false },
});

const BillingPlans = mongoose.model("BillingPlans", billingPlansSchema);

module.exports = BillingPlans;
