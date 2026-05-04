// routes/adminRoutes.js

const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const logController = require("../controllers/logController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const ROLES = require("../config/roles");// ======================================
// ADMIN PROTECTED ROUTES
// ======================================

// Get all users
router.get(
  "/users",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.getAllUsers
);

// Create citizen record (NEW dummy biometric data)
router.post(
  "/citizen-records",
  authMiddleware,
  upload.fields([{ name: "fingerprintImage", maxCount: 1 }, { name: "photoImage", maxCount: 1 }]),
  adminController.createCitizenRecord
);

// Get all citizen records
router.get(
  "/citizens",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.getAllCitizens
);

// Update citizen record
router.put(
  "/citizens/:id",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.updateCitizenRecord
);

// Delete citizen record
router.delete(
  "/citizens/:id",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.deleteCitizenRecord
);

// Create police profile (existing)
router.post(
  "/create-police",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.createPolice
);

// Create generic user (NEW)
router.post(
  "/users",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.createUser
);

// Update user (NEW)
router.put(
  "/users/:id",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.updateUser
);

// Delete user
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.deleteUser
);


// ======================================
// SYSTEM LOGS
// ======================================

// Get all system logs
router.get(
  "/logs",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  logController.getLogs
);

// ======================================
// CASE MANAGEMENT
// ======================================

// Get all cases
router.get(
  "/cases",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.getAllCases
);

// Update case status
router.put(
  "/cases/:id/status",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.updateCaseStatus
);

// Delete case
router.delete(
  "/cases/:id",
  authMiddleware,
  roleMiddleware(ROLES.ADMIN),
  adminController.deleteCase
);


module.exports = router;