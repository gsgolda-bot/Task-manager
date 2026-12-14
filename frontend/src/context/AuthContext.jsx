import { createContext, useContext, useState } from "react";

// Create a shared authentication context
const AuthContext = createContext();

// Shortcut to access authentication information
export const useAuth = () => useContext(AuthContext);

// Authentication provider
export function AuthProvider({ children }) {

  // Get previously logged-in user from browser storage
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  // Login function
  const login = (data) => {
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}