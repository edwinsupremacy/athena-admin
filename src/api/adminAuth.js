import api from "./client";

export const loginAdmin = async ({ userNameOrEmailorPhone, password }) => {
  const response = await api.post("/api/AdminController/login-admin", {
    userNameOrEmailorPhone,
    password,
  });
  return response.data;
};

export const registerAdmin = async (payload) => {
  const response = await api.post("/api/AdminController/register-admin", payload);
  return response.data;
};

export const deleteAdminAccount = async (password) => {
  const response = await api.delete("/api/AdminController/delete-account", {
    data: { password },
  });
  return response.data;
};
