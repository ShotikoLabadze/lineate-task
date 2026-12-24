import { apiFetch } from "@/lib/api";
import { CreateOrderPayload } from "@/lib/types";

export const ordersApi = {
  getAll: () => apiFetch("/orders"),
  getById: (id: string) => apiFetch(`/orders/${id}`),
  create: (payload: CreateOrderPayload) =>
    apiFetch("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
