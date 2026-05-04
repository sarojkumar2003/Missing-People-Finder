// routes/userRoutes.js

const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const optionalAuthMiddleware = require("../middlewares/optionalAuthMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/uploadMiddleware");

const ROLES = require("../config/roles");


// ======================================
// USER CASE ROUTES
// ======================================

// Create new case (with photo upload)
router.post(
  "/cases",
  optionalAuthMiddleware, // allow anonymous uploads
  upload.single("photo"), // upload image
  userController.createCase
);


// Get logged user's cases
router.get(
  "/cases",
  authMiddleware,
  roleMiddleware(ROLES.USER, ROLES.ADMIN, ROLES.POLICE, ROLES.FAMILY),
  userController.getMyCases
);


// Get single case
router.get(
  "/cases/:id",
  authMiddleware,
  roleMiddleware(ROLES.USER, ROLES.ADMIN, ROLES.POLICE, ROLES.FAMILY),
  userController.getCaseById
);


// ======================================
// USER PROFILE ROUTES
// ======================================

// Update profile
router.put(
  "/profile",
  authMiddleware,
  roleMiddleware(ROLES.USER),
  userController.updateProfile
);


module.exports = router;