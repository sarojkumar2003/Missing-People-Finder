// services/aiService.js

const axios = require("axios");

// AI service base URL (Python FastAPI/Flask)
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";


// ======================================
// Face Matching Service
// ======================================
const matchFace = async (imageUrl) => {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/match-face`,
      {
        imageUrl,
      }
    );

    return response.data;
  } catch (error) {
    console.error("AI Service Error:", error.message);

    throw new Error("AI face matching failed");
  }
};


// ======================================
// Face Detection Service
// ======================================
const detectFace = async (imageUrl) => {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/detect-face`,
      {
        imageUrl,
      }
    );

    return response.data;
  } catch (error) {
    console.error("AI Service Error:", error.message);

    throw new Error("Face detection failed");
  }
};


module.exports = {
  matchFace,
  detectFace,
};