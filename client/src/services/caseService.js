import api from "../config/apiConfig";

// Create new missing person case
export const createCase = async (data) => {
  try {

    const res = await api.post("/cases", data);

    return res.data;

  } catch (error) {

    console.error("Create case failed:", error);
    throw error;

  }
};


// Get all cases (public)
export const getCases = async () => {
  try {
    const res = await api.get("/cases");
    return res.data.data; // Return the array of cases
  } catch (error) {
    console.error("Failed to fetch cases:", error);
    throw error;
  }
};

// Get logged user's cases
export const getMyCases = async () => {
  try {
    const res = await api.get("/cases/my-cases");
    return res.data.data; // Return the array of cases
  } catch (error) {
    console.error("Failed to fetch my cases:", error);
    throw error;
  }
};


// Get case by ID
export const getCaseById = async (id) => {
  try {
    const res = await api.get(`/cases/${id}`);
    return res.data.data;
  } catch (error) {
    console.error("Failed to fetch case:", error);
    throw error;
  }
};


// Update case
export const updateCase = async (id, data) => {
  try {

    const res = await api.put(`/cases/${id}`, data);

    return res.data;

  } catch (error) {

    console.error("Update case failed:", error);
    throw error;

  }
};


// Delete case
export const deleteCase = async (id) => {
  try {

    const res = await api.delete(`/cases/${id}`);

    return res.data;

  } catch (error) {

    console.error("Delete case failed:", error);
    throw error;

  }
};


// Track case status
export const getCaseStatus = async (caseId) => {
  try {

    const res = await api.get(`/cases/status/${caseId}`);

    return res.data;

  } catch (error) {

    console.error("Failed to get case status:", error);
    throw error;

  }
};

// Track citizen/public social shares for police visibility
export const trackCaseShare = async (id, platform) => {
  try {
    const res = await api.post(`/cases/${id}/share`, {
      platform,
      source: "citizen",
    });
    return res.data.data;
  } catch (error) {
    console.error("Failed to track case share:", error);
    throw error;
  }
};
