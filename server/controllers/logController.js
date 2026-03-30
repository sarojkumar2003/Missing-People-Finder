// controllers/logController.js

const SystemLog = require("../models/SystemLog");

// ======================================
// @desc    Get all system logs
// @route   GET /api/admin/logs
// @access  Super Admin / Admin
// ======================================
exports.getLogs = async (req, res, next) => {
  try {
    const logs = await SystemLog.find()
      .populate("performedBy", "name email role")
      .populate("targetUser", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// Helper function to create a log entry
// ======================================
exports.createLog = async (action, details, performedBy, targetUser = null, ipAddress = null) => {
  try {
    const log = await SystemLog.create({
      action,
      details,
      performedBy,
      targetUser,
      ipAddress,
    });
    return log;
  } catch (error) {
    console.error("Failed to create system log:", error.message);
  }
};
