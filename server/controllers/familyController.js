// controllers/familyController.js

const Case = require("../models/Case");


// ======================================
// @desc    Get all cases (search purpose)
// @route   GET /api/family/cases
// @access  Family
// ======================================
exports.getAllCases = async (req, res, next) => {
  try {
    const cases = await Case.find()
      .populate("createdBy", "name email")
      .populate("assignedPolice", "name email");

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
// @desc    Get single case by ID
// @route   GET /api/family/cases/:id
// @access  Family
// ======================================
exports.getCaseById = async (req, res, next) => {
  try {
    const caseData = await Case.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedPolice", "name email");

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: "Case not found",
      });
    }

    res.status(200).json({
      success: true,
      data: caseData,
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Search case by name
// @route   GET /api/family/search?name=xyz
// @access  Family
// ======================================
exports.searchCase = async (req, res, next) => {
  try {
    const { name } = req.query;

    const cases = await Case.find({
      fullName: { $regex: name, $options: "i" },
    });

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases,
    });
  } catch (error) {
    next(error);
  }
};