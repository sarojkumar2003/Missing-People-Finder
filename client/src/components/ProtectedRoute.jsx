import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";
import { toast } from "react-hot-toast";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        toast.error("Please log in to access this section.", { id: 'auth-err' });
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        toast.error(`Access Denied! Required roles: ${allowedRoles.join(', ')}`, { id: 'role-err' });
      }
    }
  }, [user, loading, allowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
