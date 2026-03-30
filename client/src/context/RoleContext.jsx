import { createContext, useState } from "react";

export const RoleContext = createContext();

export const RoleProvider = ({ children }) => {

  const [role, setRole] = useState(
    localStorage.getItem("role") || null
  );

  const updateRole = (newRole) => {
    localStorage.setItem("role", newRole);
    setRole(newRole);
  };

  const clearRole = () => {
    localStorage.removeItem("role");
    setRole(null);
  };

  return (
    <RoleContext.Provider
      value={{
        role,
        updateRole,
        clearRole
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};