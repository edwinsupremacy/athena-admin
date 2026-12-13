import api from "./client";

export const getAllOrders = async () => {
  const response = await api.get("/transaction/get-all");
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/transaction/get-order/${id}`);
  return response.data;
};

export const getOrderByReference = async (orderReference) => {
  const response = await api.get(
    `/transaction/get-by-reference/${orderReference}`,
  );
  return response.data;
};

export const setOrderStage = async (id, stage) =>
  api.put(`/api/orders/${id}/stage`, { stage });
