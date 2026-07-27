import api from "./client";

const normaliseItem = (item) => ({
  ...item,
  sizes: item.sizes ?? item.itemSizes ?? [],
});

export const getItems = async ({ category, shoeType, color, minPrice, maxPrice } = {}) => {
  const params = Object.fromEntries(
    Object.entries({ shoeType, color, minPrice, maxPrice }).filter(([, value]) => value !== "" && value != null),
  );
  const response = category
    ? await api.get(`/api/products/category/${category}`, { params })
    : await api.get("/api/products/get-items", { params });

  return response.data.map(normaliseItem);
};

export const getItem = async (id) => {
  const response = await api.get(`/api/products/get-item/${id}`);
  return normaliseItem(response.data);
};

const buildItemForm = ({ name, price, category, priceRange, color, shoeType, sizes, image }) => {
  const form = new FormData();
  if (name != null) form.append("Name", name);
  if (price != null) form.append("Price", price);
  if (category != null) form.append("Category", category);
  if (priceRange != null) form.append("PriceRange", priceRange);
  if (color != null) form.append("Color", color);
  if (shoeType != null) form.append("ShoeType", shoeType);
  if (image) form.append("Image", image);
  (sizes ?? []).forEach((s, i) => {
    form.append(`Sizes[${i}].Size`, s.size);
    form.append(`Sizes[${i}].StockAvailable`, s.stockAvailable);
  });
  return form;
};

export const createItem = async (item) => {
  const form = buildItemForm(item);
  const response = await api.post("/api/AdminController/post-item", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateItem = async (id, item) => {
  const form = buildItemForm(item);
  const response = await api.put(`/api/AdminController/update-item/${id}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteItem = async (id) => {
  const response = await api.delete(`/api/AdminController/delete-item/${id}`);
  return response.data;
};
