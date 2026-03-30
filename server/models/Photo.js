// models/Photo.js

const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    // Related case
    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: true,
    },

    // Who uploaded the photo
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Image path or cloud URL
    imageUrl: {
      type: String,
      required: true,
    },

    // AI extracted face encoding (optional)
    faceEncoding: {
      type: [Number], // vector array
      default: [],
    },

    // AI match score
    aiMatchScore: {
      type: Number,
      default: 0,
    },

    // Photo type (helps workflow)
    photoType: {
      type: String,
      enum: ["missing", "found", "verification"],
      default: "missing",
    },

    // AI processing status
    aiProcessed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Photo", photoSchema);