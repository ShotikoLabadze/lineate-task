import { CreateOrderPayload, Order, Product } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function apiFetch<T>(path: string, options?: RequestInit) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;

    try {
      const errorBody = await response.json();
      if (Array.isArray(errorBody?.message)) {
        errorMessage = errorBody.message.join(", ");
      } else if (typeof errorBody?.message === "string") {
        errorMessage = errorBody.message;
      }
    } catch {
      // ignore JSON parse errors
    }

    throw new ApiError(errorMessage, response.status);
  }

  return (await response.json()) as T;
}

export const api = {
  getProducts: () => apiFetch<Product[]>("/products"),
  getProduct: (id: string) => apiFetch<Product>(`/products/${id}`),
  createOrder: (payload: CreateOrderPayload) =>
    apiFetch<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getOrders: () => apiFetch<Order[]>("/orders"),
  getOrder: (id: string) => apiFetch<Order>(`/orders/${id}`),
};
