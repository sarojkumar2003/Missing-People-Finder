// controllers/policeController.js

const mongoose = require("mongoose");
const Case = require("../models/Case");
const Verification = require("../models/Verification");
const Citizen = require("../models/Citizen");
const User = require("../models/User");


// ======================================
// @desc    Get all cases for police
// @route   GET /api/police/cases
// @access  Police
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
// @desc    Get single case details
// @route   GET /api/police/cases/:id
// @access  Police
// ======================================
exports.getCaseById = async (req, res, next) => {
  try {
    // check valid mongo id
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid case ID",
      });
    }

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
// @desc    Verify case (approve/reject)
// @route   PUT /api/police/cases/:id/verify
// @access  Police
// ======================================
exports.verifyCase = async (req, res, next) => {
  try {
    const { status, aiMatchScore, remarks } = req.body;

    // validate status
    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'verified' or 'rejected'",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid case ID",
      });
    }

    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: "Case not found",
      });
    }

    // update case
    caseData.verificationStatus = status;
    caseData.assignedPolice = req.user.id;

    if (aiMatchScore !== undefined) {
      caseData.aiMatchScore = aiMatchScore;
    }

    await caseData.save();

    // verification log
    await Verification.create({
      caseId: caseData._id,
      photoId: null,
      policeOfficer: req.user.id,
      status: status === "verified" ? "approved" : "rejected",
      aiMatchScore: aiMatchScore || 0,
      remarks: remarks || "",
      verifiedAt: new Date(),
    });

    res.status(200).json({
      success: true,
      message: "Case verification updated successfully",
      data: caseData,
    });

  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Assign police to case
// @route   PUT /api/police/cases/:id/assign
// @access  Police
// ======================================
exports.assignCase = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid case ID",
      });
    }

    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: "Case not found",
      });
    }

    if (caseData.assignedPolice) {
      return res.status(400).json({
        success: false,
        message: "Case already assigned",
      });
    }

    caseData.assignedPolice = req.user.id;
    await caseData.save();

    res.status(200).json({
      success: true,
      message: "Case assigned successfully",
      data: caseData,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Create missing person report (Police)
// @route   POST /api/police/report-missing
// @access  Police
// ======================================
exports.createReport = async (req, res, next) => {
  try {
    const {
      fullName, age, gender, identifyingMarks,
      height, weight, complexion, lastSeenLocation,
      lastSeenDate, familyContact, jurisdiction,
      fingerprint
    } = req.body;

    // Use uploaded file path from multer, fall back to body if provided
    const photo = req.file
      ? `/uploads/cases/${req.file.filename}`
      : req.body.photo || null;

    const newCase = await Case.create({
      fullName,
      age,
      gender,
      identifyingMarks,
      height,
      weight,
      complexion,
      lastSeenLocation,
      lastSeenDate,
      photo,
      familyContact,
      jurisdiction,
      fingerprint,
      caseType: "missing",
      createdBy: req.user.id,
      assignedPolice: req.user.id,
      verificationStatus: "verified"
    });

    res.status(201).json({
      success: true,
      message: "Missing person report created successfully",
      data: newCase
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Create found person entry (Police)
// @route   POST /api/police/found-entry
// @access  Police
// ======================================
exports.createFoundEntry = async (req, res, next) => {
  try {
    const {
      fullName, age, gender, identifyingMarks,
      height, weight, complexion, locationFound,
      photo, jurisdiction, fingerprint
    } = req.body;

    const newCase = await Case.create({
      fullName: fullName || "Unknown",
      age: age || 0,
      gender,
      identifyingMarks,
      height,
      weight,
      complexion,
      locationFound,
      photo,
      jurisdiction,
      fingerprint,
      caseType: "found",
      createdBy: req.user.id,
      assignedPolice: req.user.id,
      verificationStatus: "pending"
    });

    res.status(201).json({
      success: true,
      message: "Found person entry recorded successfully",
      data: newCase
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Get tactical alerts (recent cases)
// @route   GET /api/police/alerts
// @access  Police
// ======================================
exports.getAlerts = async (req, res, next) => {
  try {
    // Fetch cases created in the last 24 hours
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentCases = await Case.find({ createdAt: { $gte: yesterday } })
      .sort({ createdAt: -1 })
      .limit(10);

    // Map cases to tactical alert format
    const alertsData = recentCases.map((c, index) => {
      let type = "DISPATCH";
      let status = "info";
      let bg = "bg-blue-50 border-blue-100";

      if (c.caseType === "missing" && c.age < 18) {
        type = "HIGH_PRIORITY";
        status = "active";
        bg = "bg-red-50 border-red-100";
      } else if (c.caseType === "found") {
        type = "FOUND_MATCH";
        status = "resolved";
        bg = "bg-emerald-50 border-emerald-100";
      }

      return {
        id: c._id,
        type,
        title: `${c.caseType === "missing" ? "Missing" : "Found"} Report: ${c.fullName}`,
        message: `Subject: ${c.fullName}, ${c.age}y/o. ${c.caseType === "missing" ? "Last seen" : "Found"} at ${c.lastSeenLocation || c.locationFound}.`,
        time: new Date(c.createdAt).toLocaleTimeString(),
        location: c.jurisdiction || "Central District",
        status,
        bg,
        caseId: c._id
      };
    });

    res.status(200).json({
      success: true,
      count: alertsData.length,
      data: alertsData
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Update case status/resolution
// @route   PUT /api/police/cases/:id/status
// @access  Police
// ======================================
exports.updateCaseStatus = async (req, res, next) => {
  try {
    const { status, remarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid case ID" });
    }

    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({ success: false, message: "Case not found" });
    }

    caseData.verificationStatus = status;
    await caseData.save();

    await Verification.create({
      caseId: caseData._id,
      policeOfficer: req.user.id,
      status: status === "resolved" ? "approved" : status,
      remarks: remarks || `Status updated to ${status}`,
      verifiedAt: new Date(),
    });

    res.status(200).json({
      success: true,
      message: `Case status updated to ${status}`,
      data: caseData
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Verify/Search Biometric Data (Dummy)
// @route   POST /api/police/fingerprint-verify
// @access  Police
// ======================================
exports.verifyFingerprint = async (req, res, next) => {
  try {
    // Expecting an image upload `biometric`
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Biometric image (fingerprint or photo) is required."
      });
    }

    // Since this is a dummy demonstration, we fetch all citizens
    // and assign random confidence scores to simulate a search.
    const citizens = await Citizen.find();
    
    if (!citizens || citizens.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No source identity records found. Please ensure the central registry is populated."
      });
    }

    // Map citizens to match results with random confidence
    // We filter for results > 15% and then sort.
    let matches = await Promise.all(citizens.map(async (citizen) => {
       const confidence = Math.floor(Math.random() * 85) + 15; // 15-99%
       
       // Check if this citizen is currently in the Missing Cases database
       const missingCase = await Case.findOne({ 
         fullName: citizen.fullName, 
         caseType: "missing",
         verificationStatus: { $nin: ["resolved", "closed", "matched"] } 
       });

       return {
         id: citizen._id,
         fullName: citizen.fullName,
         contactNumber: citizen.contactNumber,
         address: citizen.address,
         dateOfBirth: citizen.dateOfBirth,
         bloodGroup: citizen.bloodGroup,
         gender: citizen.gender,
         aadhaarNumber: citizen.aadhaarNumber,
         imageUrl: citizen.photoImage || citizen.fingerprintImage,
         matchConfidence: confidence,
         isMissing: !!missingCase,
         caseId: missingCase ? missingCase._id : null
       };
    }));

    // Sort by confidence descending and take top 10
    matches.sort((a, b) => b.matchConfidence - a.matchConfidence);
    const topMatches = matches.slice(0, 10);

    // Identify the absolute best match
    if (topMatches.length > 0) {
      topMatches[0].isBestMatch = true;
    }

    // Simulate forensic analysis delay
    setTimeout(() => {
      res.status(200).json({
        success: true,
        count: topMatches.length,
        message: `Sweep Complete: ${topMatches.length} potential matches identified.`,
        data: topMatches
      });
    }, 2000);

  } catch (error) {
    next(error);
  }
};

// ======================================
// @desc    Update Police Location
// @route   POST /api/police/update-location
// @access  Police/Admin
// ======================================
exports.updateLocation = async (req, res, next) => {
  try {
    const { lat, lng, name } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "Coordinates missing" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.lastLocation = {
      lat,
      lng,
      name: name || user.lastLocation.name,
      updatedAt: new Date()
    };

    await user.save();

    res.status(200).json({ success: true, message: "Location updated" });
  } catch (error) {
    next(error);
  }
};
