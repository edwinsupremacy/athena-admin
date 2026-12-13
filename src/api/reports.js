import api from "./client";
export const getMonthlySales = async (month) =>
  (await api.get("/api/reports/monthly-sales", { params: { month } })).data;