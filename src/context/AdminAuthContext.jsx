import { createContext, useContext, useState } from "react";
import { loginAdmin as loginAdminRequest, registerAdmin as registerAdminRequest } from "../api/adminAuth";

const AdminAuthContext = createContext(null);
const TOKEN_KEY = "athena-admin-token";
const USER_KEY = "athena-admin-user";

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null;
  } catch {
    return null;
  }
};

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(readUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (credentials) => {
    setLoading(true);
    setError("");
    try {
      const data = await loginAdminRequest(credentials);
      const user = {
        userName: data.userName,
        firstName: data.firstName,
        secondName: data.secondName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        role: data.role,
      };
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      setAdmin(user);
      return true;
    } catch (err) {
      setError(err.response?.data ?? "Login failed. Check your credentials.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    setError("");
    try {
      const data = await registerAdminRequest(payload);
      const user = {
        userName: data.userName,
        firstName: data.firstName,
        secondName: data.secondName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        role: data.role,
      };
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      setAdmin(user);
      return true;
    } catch (err) {
      setError(err.response?.data ?? "Registration failed. Try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{ admin, isAuthenticated: Boolean(admin), login, register, logout, loading, error }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return context;
};