import api from "../config/apiConfig";

// ===============================
// GET ALL USERS (Admin Only)
// ===============================
export const getAllUsers = async () => {
  try {
    const res = await api.get("/admin/users");
    return res.data;
  } catch (error) {
    console.error("Fetch all users failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// CREATE POLICE PROFILE (Admin Only - Legacy)
// ===============================
export const createPoliceProfile = async (policeData) => {
  try {
    const res = await api.post("/admin/create-police", policeData);
    return res.data;
  } catch (error) {
    console.error("Create police failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// CREATE USER (Generic - Admin Only)
// ===============================
export const createUser = async (userData) => {
  try {
    const res = await api.post("/admin/users", userData);
    return res.data;
  } catch (error) {
    console.error("Create user failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// UPDATE USER (Admin Only)
// ===============================
export const updateUser = async (userId, userData) => {
  try {
    const res = await api.put(`/admin/users/${userId}`, userData);
    return res.data;
  } catch (error) {
    console.error("Update user failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// DELETE USER (Admin Only)
// ===============================
export const deleteUser = async (userId) => {
  try {
    const res = await api.delete(`/admin/users/${userId}`);
    return res.data;
  } catch (error) {
    console.error("Delete user failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// GET ALL CASES (Admin Only)
// ===============================
export const getAllCases = async () => {
  try {
    const res = await api.get("/admin/cases");
    return res.data;
  } catch (error) {
    console.error("Fetch all cases failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// UPDATE CASE STATUS (Admin Only)
// ===============================
export const updateCaseStatus = async (caseId, statusData) => {
  try {
    const res = await api.put(`/admin/cases/${caseId}/status`, statusData);
    return res.data;
  } catch (error) {
    console.error("Update case status failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// DELETE CASE (Admin Only)
// ===============================
export const deleteCase = async (caseId) => {
  try {
    const res = await api.delete(`/admin/cases/${caseId}`);
    return res.data;
  } catch (error) {
    console.error("Delete case failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// GET SYSTEM LOGS (Admin Only)
// ===============================
export const getSystemLogs = async () => {
    try {
        const res = await api.get("/admin/logs");
        return res.data;
    } catch (error) {
        console.error("Fetch system logs failed:", error.response?.data || error.message);
        throw error.response?.data || error;
    }
};

// ===============================
// CREATE CITIZEN RECORD (Admin Only)
// ===============================
export const createCitizenRecord = async (formData) => {
  try {
    const res = await api.post("/admin/citizen-records", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ===============================
// GET ALL CITIZEN RECORDS (Admin Only)
// ===============================
export const getAllCitizens = async () => {
    try {
        const res = await api.get("/admin/citizens");
        return res.data;
    } catch (error) {
        console.error("Fetch all citizens failed:", error.response?.data || error.message);
        throw error.response?.data || error;
    }
};

// ===============================
// UPDATE CITIZEN RECORD (Admin Only)
// ===============================
export const updateCitizenRecord = async (citizenId, citizenData) => {
    try {
        const res = await api.put(`/admin/citizens/${citizenId}`, citizenData);
        return res.data;
    } catch (error) {
        console.error("Update citizen record failed:", error.response?.data || error.message);
        throw error.response?.data || error;
    }
};

// ===============================
// DELETE CITIZEN RECORD (Admin Only)
// ===============================
export const deleteCitizenRecord = async (citizenId) => {
    try {
        const res = await api.delete(`/admin/citizens/${citizenId}`);
        return res.data;
    } catch (error) {
        console.error("Delete citizen record failed:", error.response?.data || error.message);
        throw error.response?.data || error;
    }
};
