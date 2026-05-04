// models/User.js

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const ROLES = require("../config/roles");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      minlength: [5, "Name must be at least 5 characters long"],
      match: [/^(?=.*[a-zA-Z])[a-zA-Z0-9 ]+$/, "Name must contain at least one letter and no special characters"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email address",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isSuperAdmin: {
      type: Boolean,
      default: false,
    },

    bio: {
      type: String,
      default: "",
      trim: true,
    },

    organization: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    // ===============================
    // POLICE & ADMIN SECURITY FIELDS
    // ===============================

    adminId: {
      type: String,
      default: null,
      trim: true,
    },

    currentChallenge: {
      type: String,
      default: null,
      select: false,
    },

    webAuthnCredentials: [
      {
        credentialID: { type: String, required: true },
        credentialPublicKey: { type: Buffer, required: true },
        counter: { type: Number, required: true },
        transports: { type: [String], default: [] },
      }
    ],

    fingerprintStartTime: {
      type: Date,
      default: null,
    },

    loginBlockedUntil: {
      type: Date,
      default: null,
    },
    
    lastLocation: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      name: { type: String, default: "" },
      updatedAt: { type: Date, default: null }
    },
  },
  { timestamps: true }
);



// ===============================
// HASH PASSWORD BEFORE SAVE
// ===============================
userSchema.pre("save", async function () {

  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);

});



// ===============================
// COMPARE PASSWORD
// ===============================
userSchema.methods.comparePassword = async function (enteredPassword) {

  return await bcrypt.compare(enteredPassword, this.password);

};



// ===============================
// EXPORT MODEL
// ===============================
module.exports = mongoose.model("User", userSchema);