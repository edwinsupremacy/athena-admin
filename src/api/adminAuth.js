import api from "./client";

export const loginAdmin = async ({ userNameOrEmailorPhone, password }) => {
  console.log("Sending:", { userNameOrEmailorPhone, password });

  const response = await api.post("/api/Admin/login-admin", {
    userNameOrEmailorPhone,
    password,
  });

  return response.data;
};

export const registerAdmin = async (payload) => {
  const response = await api.post("/api/Admin/register-admin", payload);
  return response.data;
};

export const deleteAdminAccount = async (password) => {
  const response = await api.delete("/api/Admin/delete-account", {
    data: { password },
  });
  return response.data;
};
///fixes for later