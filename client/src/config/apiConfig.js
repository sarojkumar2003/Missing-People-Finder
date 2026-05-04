import axios from "axios";

// ===============================
// BASE API URL
// ===============================
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";


// ===============================
// CREATE AXIOS INSTANCE
// ===============================
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});


// ===============================
// REQUEST INTERCEPTOR
// Attach JWT token automatically
// ===============================
api.interceptors.request.use(
  (config) => {

    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;

  },
  (error) => {
    return Promise.reject(error);
  }
);


// ===============================
// RESPONSE INTERCEPTOR
// Global API error handling
// ===============================
api.interceptors.response.use(
  (response) => response,

  (error) => {

    if (error.response) {

      const { status, data } = error.response;

      console.error("API Error:", data);

      // Unauthorized (token expired or invalid)
      if (status === 401) {
        sessionStorage.removeItem("token");

        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      // Forbidden
      if (status === 403) {
        console.warn("Access denied");
      }

      // Server error
      if (status === 500) {
        console.error("Server error occurred");
      }
    }

    return Promise.reject(error);
  }
);


export default api;