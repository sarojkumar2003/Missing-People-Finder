// routes/caseRoutes.js

const express = require("express");
const router = express.Router();

const caseController = require("../controllers/caseController");
const authMiddleware = require("../middlewares/authMiddleware");

// Public route to get all cases
router.get("/", caseController.getAllCases);

// Private route to get logged user's cases (must be before /:id)
router.get("/my-cases", authMiddleware, caseController.getMyCases);

// Public route to track social sharing activity
router.post("/:id/share", caseController.trackCaseShare);

// Public route to get a single case by ID
router.get("/:id", caseController.getCaseById);

module.exports = router;
