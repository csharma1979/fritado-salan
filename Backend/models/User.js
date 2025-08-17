const mongoose = require("mongoose");
const {
  createBillingPlanForNewUser,
 
} = require("../controllers/BillingsAndPlans/BillingPlans");

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      unique: true,
    },
    firstname: {
      type: String,
      required: true,
      trim: true,
    },
    lastname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      //required: true,
    },
    profilePicture: {
      type: String, // could be a base64 string or a URL
      default: "",  // optional
    },
    securityPin: {
      type: Number,
      default: 1234,
    },
    role: {
      type: String,
    },
    contactNumber: {
      type: String,
      // required: true,
    },
    countryCode: { type: String, required: false },
    ip: { type: String, required: false },
    region: { type: String, required: false },
    city: { type: String, required: false },
    termsAccepted: {
      type: Boolean,
      default: false,
    },
    token: {
      type: String,
    },
    accountStatus: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    hasLoggedInBefore: {
      type: Boolean,
      default: false,
    },
    lastVisited: {
      type: String,
      default: "/business-info",
    },
    stepsCompleted: {
      type: Boolean,
      default: false,
    },
    resetPasswordExpires: {
      type: Date,
    },
    analyticsPropertyId: {
      type: Number,
      default: "123456789",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  try {
    if (this.isNew) {
      // Create a new billing plan for the user
      await createBillingPlanForNewUser(this);
      
    }
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model("User", userSchema);
