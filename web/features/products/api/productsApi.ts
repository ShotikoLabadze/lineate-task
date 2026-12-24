import { apiFetch } from "@/lib/api";

export const productsApi = {
  getAll: () => apiFetch("/products"),
  getById: (id: string) => apiFetch(`/products/${id}`),
};
