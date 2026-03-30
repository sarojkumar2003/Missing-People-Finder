// models/Verification.js

const mongoose = require("mongoose");

const verificationSchema = new mongoose.Schema(
  {
    // Related case
    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: true,
    },

    // Related photo used for verification
    photoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Photo",
      required: true,
    },

    // Police officer who verified
    policeOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Verification result
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // AI score at time of verification
    aiMatchScore: {
      type: Number,
      default: 0,
    },

    // Optional biometric info
    biometricUsed: {
      type: String,
      enum: ["face", "fingerprint", "iris", "none"],
      default: "face",
    },

    // Police notes
    remarks: {
      type: String,
      default: "",
    },

    // Verification timestamp
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Verification", verificationSchema);