import { createContext, useState, useEffect } from "react";
import api from "../config/apiConfig";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(sessionStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);

  // Check token on app load
  useEffect(() => {
    const fetchUser = async () => {
      // Only fetch if we have a token but NO user object in state yet
      if (token && !user) {
        try {
          const res = await api.get('/auth/me');
          if (res.data?.success) {
            setUser(res.data.data);
          } else {
            setUser(null);
            setToken(null);
            sessionStorage.removeItem("token");
          }
        } catch (err) {
          console.error("Failed to authenticate token:", err);
          setUser(null);
          setToken(null);
          sessionStorage.removeItem("token");
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token, user]); // Added user to dependencies to handle the !user check correctly

  // Login function
  const login = (userData, authToken) => {
    sessionStorage.setItem("token", authToken);
    setUser(userData);
    setToken(authToken);
  };

  // Logout function
  const logout = () => {
    sessionStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};