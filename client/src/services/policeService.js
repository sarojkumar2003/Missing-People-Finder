import api from "../config/apiConfig";

// ===============================
// GET ALL CASES FOR POLICE
// ===============================
export const getPoliceCases = async () => {
  try {
    const res = await api.get("/police/cases");
    return res.data;
  } catch (error) {
    console.error("Police: Fetch cases failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// GET CASE BY ID
// ===============================
export const getPoliceCaseById = async (id) => {
  try {
    const res = await api.get(`/police/cases/${id}`);
    return res.data;
  } catch (error) {
    console.error("Police: Fetch case by ID failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// ASSIGN CASE TO SELF
// ===============================
export const assignCase = async (id) => {
  try {
    const res = await api.put(`/police/cases/${id}/assign`);
    return res.data;
  } catch (error) {
    console.error("Police: Assign case failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// VERIFY CASE
// ===============================
export const verifyCaseStatus = async (id, verificationData) => {
  try {
    const res = await api.put(`/police/cases/${id}/verify`, verificationData);
    return res.data;
  } catch (error) {
    console.error("Police: Verify case failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// FINGERPRINT VERIFICATION
// ===============================
export const verifyPersonFingerprint = async (fingerprintData) => {
  try {
    const res = await api.post("/police/fingerprint-verify", fingerprintData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    console.error("Police: Fingerprint verification failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};
// ===============================
// REPORT MISSING PERSON (POLICE)
// ===============================
export const reportMissingPerson = async (reportData, photoFile) => {
  try {
    const formData = new FormData();

    // Append all text fields
    Object.entries(reportData).forEach(([key, value]) => {
      if (value !== null && value !== undefined && typeof value !== "object") {
        formData.append(key, value);
      }
    });

    // Append nested familyContact fields
    if (reportData.familyContact) {
      formData.append("familyContact[name]", reportData.familyContact.name || "");
      formData.append("familyContact[phone]", reportData.familyContact.phone || "");
      formData.append("familyContact[address]", reportData.familyContact.address || "");
    }

    // Append actual image file if provided
    if (photoFile) {
      formData.append("photo", photoFile);
    }

    const res = await api.post("/police/report-missing", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    console.error("Police: Report missing person failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// RECORD FOUND PERSON (POLICE)
// ===============================
export const recordFoundPerson = async (foundData) => {
  try {
    const res = await api.post("/police/found-entry", foundData);
    return res.data;
  } catch (error) {
    console.error("Police: Record found person failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// GET TACTICAL ALERTS
// ===============================
export const getTacticalAlerts = async () => {
  try {
    const res = await api.get("/police/alerts");
    return res.data;
  } catch (error) {
    console.error("Police: Fetch alerts failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// UPDATE CASE STATUS
// ===============================
export const updateCaseStatus = async (id, statusData) => {
  try {
    const res = await api.put(`/police/cases/${id}/status`, statusData);
    return res.data;
  } catch (error) {
    console.error("Police: Update case status failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// UPDATE POLICE LOCATION
// ===============================
export const updatePoliceLocation = async (locationData) => {
  try {
    const res = await api.post("/police/update-location", locationData);
    return res.data;
  } catch (error) {
    console.error("Police: Update location failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};
