import api from "../config/apiConfig";

// Upload image and scan face
export const scanFace = async (formData) => {
  try {

    const response = await api.post("/ai/scan", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    return response.data;

  } catch (error) {

    console.error("Face scan failed:", error);
    throw error;

  }
};


// Match face with missing persons database
export const matchFace = async (formData) => {
  try {

    const response = await api.post("/ai/match", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    return response.data;

  } catch (error) {

    console.error("Face matching failed:", error);
    throw error;

  }
};


// Get AI scan history (optional)
export const getScanHistory = async () => {
  try {

    const response = await api.get("/ai/history");

    return response.data;

  } catch (error) {

    console.error("Failed to fetch scan history");
    throw error;

  }
};