// controllers/userController.js

const Case = require("../models/Case");
const User = require("../models/User");


// ======================================
// @desc    Create new missing person case
// @route   POST /api/user/cases
// @access  User
// ======================================
exports.createCase = async (req, res, next) => {
  try {
    const {
      fullName,
      age,
      gender,
      description,
      lastSeenLocation,
      lastSeenDate,
      familyContact,
      jurisdiction,
      reporterName,
      reporterPhone,
    } = req.body;

    // validation
    if (!fullName || !age || !gender || !lastSeenLocation) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    // if anonymous, require reporter details
    if (!req.user && (!reporterName || !reporterPhone)) {
      return res.status(400).json({
        success: false,
        message: "Reporter name and phone number are required for anonymous reports.",
      });
    }

    // image from upload middleware
    const photo = req.file
      ? `/uploads/cases/${req.file.filename}`
      : null;

    const newCase = await Case.create({
      fullName,
      age,
      gender,
      description,
      lastSeenLocation,
      lastSeenDate,
      jurisdiction: jurisdiction || "Central",
      photo,
      familyContact,
      reporterName: req.user ? req.user.name : reporterName,
      reporterPhone: reporterPhone,
      createdBy: req.user ? req.user.id : undefined,
    });

    res.status(201).json({
      success: true,
      message: "Case created successfully",
      data: newCase,
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Get logged user's cases
// @route   GET /api/user/cases
// @access  User
// ======================================
exports.getMyCases = async (req, res, next) => {
  try {
    const cases = await Case.find({
      createdBy: req.user.id,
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



// ======================================
// @desc    Get single case by ID
// @route   GET /api/user/cases/:id
// @access  User
// ======================================
exports.getCaseById = async (req, res, next) => {
  try {
    const caseData = await Case.findOne({
      _id: req.params.id,
      createdBy: req.user.id, // security check
    });

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: "Case not found or access denied",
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
// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  User
// ======================================
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, bio, organization, address } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, bio, organization, address },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};