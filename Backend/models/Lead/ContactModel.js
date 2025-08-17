const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const contactSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    folderName: {
      type: String,
      required: true,
    },
    sourceType: {
      type: String,
      enum: ["campaign", "contactUpload"],
      required: true,
    },
    contacts: [
      {
        email: { type: String, trim: true, lowercase: true },
        firstName: { type: String, trim: true },
        lastName: { type: String, trim: true },
        sms: { type: String, trim: true },
        landlineNumber: { type: String, trim: true },
        whatsapp: { type: String, trim: true },
        company: { type: String, trim: true },
        businessDomain: { type: String, trim: true },
        address: { type: String, trim: true },
      },
    ],
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
    },
    schedule: {
      isScheduled: { type: Boolean, default: false },
      sendTime: { type: Date },
      status: {
        type: String,
        enum: ["Start", "Draft", "Stop"], // start - stop
        default: "Draft",
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ContactFolder", contactSchema);
