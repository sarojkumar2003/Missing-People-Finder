import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";

// Auth Pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";

// User Pages
import Home from "../pages/users/Home";
import UploadPhoto from "../pages/users/UploadPhoto";
import Profile from "../pages/users/Profile";
import MyCases from "../pages/users/MyCases";
import About from "../pages/users/About";
import Cases from "../pages/users/Cases";
import CaseDetail from "../pages/users/CaseDetail";
import Contact from "../pages/users/Contact";
import AlertTracker from "../pages/public/AlertTracker";
import CitizenLocationFinder from "../pages/users/CitizenLocationFinder";

// Family Pages
import SearchPerson from "../pages/family/SearchPerson";
import UploadDetails from "../pages/family/UploadDetails";
import Notifications from "../pages/family/Notifications";
import TrackStatus from "../pages/family/TrackStatus";

// Police Pages
import PoliceDashboard from "../pages/police/PoliceDashboard";
import MissingCases from "../pages/police/MissingCases";
import VerifyPerson from "../pages/police/VerifyPerson";
import CaseDetails from "../pages/police/CaseDetails";
import ScanVerification from "../pages/police/ScanVerification";
import CaseManagement from "../pages/police/CaseManagement";
import FoundPersonEntry from "../pages/police/FoundPersonEntry";
import ReportPerson from "../pages/police/ReportPerson";
import RegistrySearch from "../pages/police/RegistrySearch";
import PoliceNotifications from "../pages/police/PoliceNotifications";
import BiometricSearch from "../pages/police/BiometricSearch";

// Admin Pages
import Dashboard from "../pages/admin/Dashboard";
import ManageUsers from "../pages/admin/ManageUsers";
import Reports from "../pages/admin/Reports";
import Settings from "../pages/admin/Settings";
import SystemLogs from "../pages/admin/SystemLogs";
import MissingPersonsDB from "../pages/admin/MissingPersonsDB";
import CitizenRegistry from "../pages/admin/CitizenRegistry";
import CitizenDirectory from "../pages/admin/CitizenDirectory";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* User Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/upload-photo" element={<UploadPhoto />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/my-cases" element={<MyCases />} />
      <Route path="/about" element={<About />} />
      <Route path="/cases" element={<Cases />} />
      <Route path="/cases/:id" element={<CaseDetail />} />
      <Route path="/contact" element={<Contact />} />
      {/* Public covert tracking link */}
      <Route path="/alert/verify/:trackingId" element={<AlertTracker />} />
      {/* Citizen location finder */}
      <Route path="/find-location" element={<CitizenLocationFinder />} />


      {/* Family Routes */}
      <Route path="/search-person" element={<SearchPerson />} />
      <Route path="/upload-details" element={<UploadDetails />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/track-status" element={<TrackStatus />} />

      {/* Police Routes */}
      <Route path="/police/dashboard" element={<ProtectedRoute allowedRoles={['police']}><PoliceDashboard /></ProtectedRoute>} />
      <Route path="/police/cases" element={<ProtectedRoute allowedRoles={['police']}><MissingCases /></ProtectedRoute>} />
      <Route path="/police/verify" element={<ProtectedRoute allowedRoles={['police']}><VerifyPerson /></ProtectedRoute>} />
      <Route path="/police/case-details/:id" element={<ProtectedRoute allowedRoles={['police']}><CaseDetails /></ProtectedRoute>} />
      <Route path="/police/scanner" element={<ProtectedRoute allowedRoles={['police']}><ScanVerification /></ProtectedRoute>} />
      <Route path="/police/management" element={<ProtectedRoute allowedRoles={['police']}><CaseManagement /></ProtectedRoute>} />
      <Route path="/police/found-entry" element={<ProtectedRoute allowedRoles={['police']}><FoundPersonEntry /></ProtectedRoute>} />
      <Route path="/police/found-person" element={<ProtectedRoute allowedRoles={['police']}><FoundPersonEntry /></ProtectedRoute>} /> {/* Alias */}
      <Route path="/police/report" element={<ProtectedRoute allowedRoles={['police']}><ReportPerson /></ProtectedRoute>} />
      <Route path="/police/report-person" element={<ProtectedRoute allowedRoles={['police']}><ReportPerson /></ProtectedRoute>} /> {/* Alias */}
      <Route path="/police/registry" element={<ProtectedRoute allowedRoles={['police']}><RegistrySearch /></ProtectedRoute>} />
      <Route path="/police/alerts" element={<ProtectedRoute allowedRoles={['police']}><PoliceNotifications /></ProtectedRoute>} />
      <Route path="/police/biometric-search" element={<ProtectedRoute allowedRoles={['police']}><BiometricSearch /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>} />
      <Route path="/admin/manage-users" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers /></ProtectedRoute>} />
      <Route path="/admin/police" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers forcedRole="police" /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers forcedRole="user" /></ProtectedRoute>} />
      <Route path="/admin/admins" element={<ProtectedRoute allowedRoles={['admin']}><ManageUsers forcedRole="admin" /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><Reports /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><Settings /></ProtectedRoute>} />
      <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['admin']}><SystemLogs /></ProtectedRoute>} />
      <Route path="/admin/missing-persons" element={<ProtectedRoute allowedRoles={['admin']}><MissingPersonsDB /></ProtectedRoute>} />
      <Route path="/admin/citizen-registry" element={<ProtectedRoute allowedRoles={['admin']}><CitizenRegistry /></ProtectedRoute>} />
      <Route path="/admin/citizen-directory" element={<ProtectedRoute allowedRoles={['admin']}><CitizenDirectory /></ProtectedRoute>} />

    </Routes>
  );
}