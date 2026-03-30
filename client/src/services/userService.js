import api from "../config/apiConfig";

// ===============================
// GET CURRENT USER PROFILE
// ===============================
export const getUserProfile = async () => {
  try {
    const res = await api.get("/auth/me");
    return res.data;
  } catch (error) {
    console.error("Fetch profile failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// UPDATE USER PROFILE
// ===============================
export const updateUserProfile = async (profileData) => {
  try {
    const res = await api.put("/user/profile", profileData);
    return res.data;
  } catch (error) {
    console.error("Update profile failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// CREATE MISSING PERSON CASE
// ===============================
export const createCase = async (formData) => {
  try {
    const res = await api.post("/user/cases", formData, {
      headers: {
        "Content-Type": "multipart/form-data" // Support image uploading
      }
    });
    return res.data;
  } catch (error) {
    console.error("Create case failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};
