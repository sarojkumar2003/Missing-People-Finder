// server/models/VerificationForm.js

const mongoose = require("mongoose");

const verificationFormSchema = new mongoose.Schema(
  {
    aadhaarNumber: String,
    name: String,
    photo: String,
    phone: String,
    address: String,

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "VerificationForm",
  verificationFormSchema
);