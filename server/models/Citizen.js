const mongoose = require("mongoose");

const citizenSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    contactNumber: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    dateOfBirth: {
      type: Date
    },
    bloodGroup: {
      type: String
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Unknown"],
      default: "Unknown"
    },
    aadhaarNumber: {
      type: String,
      trim: true
    },
    fingerprintImage: {
      type: String, // Path/URL to the uploaded fingerprint
    },
    photoImage: {
      type: String, // Path/URL to the uploaded photo
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Citizen", citizenSchema);
