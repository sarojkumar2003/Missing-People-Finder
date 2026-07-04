// controllers/caseController.js

const Case = require("../models/Case");

const SHARE_PLATFORMS = ["native", "whatsapp", "facebook", "twitter", "copy", "other"];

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

// ======================================
// @desc    Track a public social share for a case
// @route   POST /api/cases/:id/share
// @access  Public
// ======================================
exports.trackCaseShare = async (req, res, next) => {
  try {
    const platform = SHARE_PLATFORMS.includes(req.body.platform)
      ? req.body.platform
      : "other";

    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({ success: false, message: "Case not found" });
    }

    if (!caseData.socialSharing) {
      caseData.socialSharing = {};
    }

    caseData.socialSharing.totalShares = (caseData.socialSharing.totalShares || 0) + 1;
    caseData.socialSharing.platforms = {
      native: caseData.socialSharing.platforms?.native || 0,
      whatsapp: caseData.socialSharing.platforms?.whatsapp || 0,
      facebook: caseData.socialSharing.platforms?.facebook || 0,
      twitter: caseData.socialSharing.platforms?.twitter || 0,
      copy: caseData.socialSharing.platforms?.copy || 0,
      other: caseData.socialSharing.platforms?.other || 0,
    };
    caseData.socialSharing.shareEvents = caseData.socialSharing.shareEvents || [];
    caseData.socialSharing.platforms[platform] += 1;
    caseData.socialSharing.lastSharedAt = new Date();
    caseData.socialSharing.shareEvents.push({
      platform,
      sharedBy: req.user?.id || null,
      source: req.body.source || "citizen",
    });

    if (caseData.socialSharing.shareEvents.length > 50) {
      caseData.socialSharing.shareEvents = caseData.socialSharing.shareEvents.slice(-50);
    }

    await caseData.save();

    res.status(200).json({
      success: true,
      message: "Share tracked successfully",
      data: caseData.socialSharing,
    });
  } catch (error) {
    next(error);
  }
};
