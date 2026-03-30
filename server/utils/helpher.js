// utils/helpers.js

// ======================================
// Generate random ID
// ======================================
const generateRandomId = (length = 8) => {
  return Math.random().toString(36).substring(2, 2 + length);
};


// ======================================
// Format API Response (optional helper)
// ======================================
const successResponse = (res, message, data = null, status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
};


// ======================================
// Format Error Response
// ======================================
const errorResponse = (res, message, status = 500) => {
  return res.status(status).json({
    success: false,
    message,
  });
};


// ======================================
// Build Upload Path
// ======================================
const buildUploadPath = (folder, filename) => {
  return `/uploads/${folder}/${filename}`;
};


// ======================================
// Validate ObjectId (MongoDB)
// ======================================
const mongoose = require("mongoose");

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};


module.exports = {
  generateRandomId,
  successResponse,
  errorResponse,
  buildUploadPath,
  isValidObjectId,
};