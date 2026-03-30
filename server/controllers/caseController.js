// controllers/caseController.js

const Case = require("../models/Case");

// ======================================
// @desc    Get all public verified cases
// @route   GET /api/cases
// @access  Public
// ======================================
exports.getAllCases = async (req, res, next) => {
  try {
    // Fetch all cases, sorted newest first
    const cases = await Case.find()
      .populate("createdBy", "name email")
      .populate("assignedPolice", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Get logged in user's cases
// @route   GET /api/cases/my-cases
// @access  Private (User)
// ======================================
exports.getMyCases = async (req, res, next) => {
  try {
    const cases = await Case.find({
      createdBy: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Get a single case by ID
// @route   GET /api/cases/:id
// @access  Public
// ======================================
exports.getCaseById = async (req, res, next) => {
  try {
    const caseData = await Case.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedPolice", "name email");

    if (!caseData) {
      return res.status(404).json({ success: false, message: "Case not found" });
    }

    res.status(200).json({ success: true, data: caseData });
  } catch (error) {
    next(error);
  }
};
