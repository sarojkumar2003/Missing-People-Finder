import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useRole from "../hooks/useRole";

export default function RoleRoutes({ children, allowedRoles }) {

  const { user } = useAuth();
  const { role } = useRole();

  // If user is not logged in
  if (!user) {
    return <Navigate to="/login" />;
  }

  // If role is not allowed
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" />;
  }

  return children;
}