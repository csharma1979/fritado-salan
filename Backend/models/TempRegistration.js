const mongoose = require("mongoose");

const tempRegistrationSchema = new mongoose.Schema(
  {
    firstname: String,
    lastname: String,
    email: { type: String, unique: true, required: true },
    contactNumber: String,
    countryCode: String,
    ip: String,
    region: String,
    city: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("TempRegistration", tempRegistrationSchema);
