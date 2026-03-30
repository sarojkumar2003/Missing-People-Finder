// App Information
export const APP_NAME = "Family Connect";


// User Roles
export const ROLES = {
  ADMIN: "admin",
  POLICE: "police",
  USER: "user",
  FAMILY: "family",
};


// Case Status
export const CASE_STATUS = {
  MISSING: "Missing",
  UNDER_INVESTIGATION: "Under Investigation",
  MATCH_FOUND: "Match Found",
  VERIFIED: "Verified",
  FOUND: "Person Found",
};


// Notification Types
export const NOTIFICATION_TYPES = {
  MATCH_FOUND: "match_found",
  CASE_UPDATE: "case_update",
  SYSTEM_ALERT: "system_alert",
};


// API Endpoints (optional)
export const API_ENDPOINTS = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  CASES: "/cases",
  NOTIFICATIONS: "/notifications",
  AI_SCAN: "/ai/scan",
};


// Pagination
export const PAGE_LIMIT = 10;