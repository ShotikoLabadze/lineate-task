import { useQuery } from "@tanstack/react-query";
import { productsApi } from "../api/productsApi";

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["products", id],
    queryFn: () => productsApi.getById(id),
    enabled: Boolean(id),
  });
}
