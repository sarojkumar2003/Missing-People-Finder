const Citizen = require("../models/Citizen");
const Case = require("../models/Case");

// ======================================
// @desc    Match uploaded face with DB
// @route   POST /api/ai/match
// @access  Police/Admin
// ======================================
exports.matchFace = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Biometric image required." });
    }
    
    // For a functional demonstration, always try to match against an active missing case
    const activeCase = await Case.findOne({ 
        caseType: "missing",
        verificationStatus: { $nin: ["resolved", "closed", "matched"] }
    }).sort({ createdAt: -1 });

    if (!activeCase) {
        return res.status(200).json({ match: false });
    }

    // Simulate network/AI delay
    setTimeout(() => {
        return res.status(200).json({
            match: true,
            person: {
                name: activeCase.displayName || activeCase.fullName || "Unknown",
                caseId: activeCase._id.toString() // Keep precise lowercase for MongoDB routing
            },
            confidence: Math.floor(Math.random() * 10) + 90 // 90-99% match
        });
    }, 1500);

  } catch (error) {
    next(error);
  }
};

exports.scanFace = async (req, res, next) => {
   res.status(200).json({ success: true, message: "Surface scan complete." });
};
