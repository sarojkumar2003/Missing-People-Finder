import api from "../config/apiConfig";


// ===============================
// REGISTER USER
// ===============================
export const registerUser = async (userData) => {
  try {

    const res = await api.post("/auth/register", userData);

    return res.data;

  } catch (error) {

    console.error("Registration failed:", error.response?.data || error.message);

    throw error.response?.data || error;

  }
};


// ===============================
// LOGIN USER
// ===============================
export const loginUser = async (credentials) => {
  try {

    const res = await api.post("/auth/login", credentials);

    // store token
    if (res.data.token) {
      localStorage.setItem("token", res.data.token);
    }

    return res.data;

  } catch (error) {

    console.error("Login failed:", error.response?.data || error.message);

    throw error.response?.data || error;

  }
};


// ===============================
// VERIFY WEBAUTHN (LOGIN STEP 2)
// ===============================
export const verifyAuthentication = async (verificationData) => {
  try {
    const res = await api.post("/auth/verify-authentication", verificationData);

    // store token
    if (res.data.token) {
      localStorage.setItem("token", res.data.token);
    }
    return res.data;
  } catch (error) {
    console.error("WebAuthn verification failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// GENERATE WEBAUTHN REGISTRATION
// ===============================
export const generateRegOptions = async (userId) => {
  try {
    const res = await api.post("/auth/generate-registration-options", { userId });
    return res.data;
  } catch (error) {
    console.error("Generate reg options failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

// ===============================
// VERIFY WEBAUTHN REGISTRATION
// ===============================
export const verifyRegResponse = async (data) => {
  try {
    const res = await api.post("/auth/verify-registration", data);
    return res.data;
  } catch (error) {
    console.error("Verify reg response failed:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};


// ===============================
// LOGOUT USER
// ===============================
export const logoutUser = () => {

  localStorage.removeItem("token");

};


// ===============================
// GET CURRENT USER
// ===============================
export const getCurrentUser = async () => {
  try {

    const res = await api.get("/auth/me");

    return res.data;

  } catch (error) {

    console.error("Fetch user failed:", error.response?.data || error.message);

    throw error.response?.data || error;

  }
};