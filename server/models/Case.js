// models/Case.js

const mongoose = require("mongoose");
const { geocodeAddress } = require("../utils/geocoder");

const caseSchema = new mongoose.Schema(
  {
    // Person basic details
    fullName: {
      type: String,
      required: false,
      trim: true,
      validate: {
        validator: function(v) {
          // If provided, must contain at least one letter and not be just numbers
          return !v || /[a-zA-Z]/.test(v);
        },
        message: props => `${props.value} is not a valid name! Names must contain at least one letter.`
      }
    },

    age: {
      type: Number,
      required: true,
      min: [0, 'Age cannot be negative'],
      max: [120, 'Age cannot exceed 120 years']
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },

    // Case type: missing person report or found person entry
    caseType: {
      type: String,
      enum: ["missing", "found"],
      default: "missing",
    },

    identifyingMarks: {
      type: String,
      default: "",
    },

    height: String,
    weight: String,
    complexion: String,

    // Last seen or found info
    lastSeenLocation: {
      type: String,
    },

    locationFound: {
      type: String,
    },

    lastSeenDate: {
      type: Date,
    },

    jurisdiction: {
      type: String,
      default: "Central",
    },

    // Photo (image path or cloud URL)
    photo: {
      type: String,
      required: true,
    },

    // Supporting documents/evidence
    documents: [
      {
        name: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    // Anonymous reporter info (if created by guest)
    reporterName: { type: String },
    reporterPhone: { type: String },

    // Case creator (User / Family / Police)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // Made optional for anonymous reporting
    },

    // Assigned police officer (optional)
    assignedPolice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // AI matching result
    aiMatchScore: {
      type: Number,
      default: 0,
    },

    // Verification status
    verificationStatus: {
      type: String,
      enum: ["pending", "matched", "verified", "rejected", "closed", "resolved"],
      default: "pending",
    },

    // Fingerprint (image path or biometric hash)
    fingerprint: {
      type: String,
      default: null,
    },

    // Location details for Map
    locationData: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
      city: { type: String, default: "" },
      country: { type: String, default: "" },
      isMock: { type: Boolean, default: true } // Flag to identify simulated location data
    },

    // Family contact details
    familyContact: {
      name: String,
      phone: String,
      address: String,
    },

    socialSharing: {
      totalShares: { type: Number, default: 0 },
      platforms: {
        native: { type: Number, default: 0 },
        whatsapp: { type: Number, default: 0 },
        facebook: { type: Number, default: 0 },
        twitter: { type: Number, default: 0 },
        copy: { type: Number, default: 0 },
        other: { type: Number, default: 0 },
      },
      lastSharedAt: { type: Date, default: null },
      shareEvents: [
        {
          platform: {
            type: String,
            enum: ["native", "whatsapp", "facebook", "twitter", "copy", "other"],
            default: "other",
          },
          sharedAt: { type: Date, default: Date.now },
          sharedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
          },
          source: { type: String, default: "citizen" },
        },
      ],
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for a more descriptive display name when identity is unknown
caseSchema.virtual("displayName").get(function () {
  if (this.fullName && this.fullName !== "Unknown" && this.fullName !== "Unknown Subject") {
    return this.fullName;
  }
  
  const genderStr = this.gender ? this.gender.charAt(0).toUpperCase() + this.gender.slice(1) : "Person";
  const ageStr = this.age ? `${this.age} yrs` : "Unknown Age";
  
  return `Unknown ${genderStr} (${ageStr})`;
});

// Pre-save hook to geocode location if it has changed
caseSchema.pre("save", async function (next) {
  if (this.isModified("lastSeenLocation") && this.lastSeenLocation) {
    try {
      const location = await geocodeAddress(this.lastSeenLocation);
      if (location) {
        this.locationData = {
          ...location,
          isMock: false,
        };
      }
    } catch (error) {
      console.error("Hook Geocoding Error:", error);
    }
  }
  next();
});

module.exports = mongoose.model("Case", caseSchema);
