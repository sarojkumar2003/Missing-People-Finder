// routes/authRoutes.js

const express = require("express");
const router = express.Router();

const {
  register,
  login,
  verifyAuthentication,
  generateRegOptions,
  verifyRegResponse,
  getMe
} = require("../controllers/authController");

const authMiddleware = require("../middlewares/authMiddleware");


// ======================================
// AUTH ROUTES
// ======================================

// Register new user
// POST /api/auth/register
router.post("/register", register);


// Login user
// POST /api/auth/login
router.post("/login", login);


// ======================================
// WEBAUTHN BIOMETRIC SECURITY ROUTES
// ======================================

// WebAuthn Biometric verification (Login step 2)
router.post("/verify-authentication", verifyAuthentication);

// WebAuthn Registration
router.post("/generate-registration-options", generateRegOptions);
router.post("/verify-registration", verifyRegResponse);


// ======================================
// PROTECTED ROUTES
// ======================================

// Get logged-in user profile
// GET /api/auth/me
router.get("/me", authMiddleware, getMe);


module.exports = router;