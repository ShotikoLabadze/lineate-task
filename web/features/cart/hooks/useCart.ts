import { useCreateOrder } from "@/features/orders/hooks/UseOrders";
import { useRouter } from "next/navigation";
import { useCart } from "../context/cart-context";

export function useCheckout() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const createOrder = useCreateOrder();

  function placeOrder() {
    createOrder.mutate(
      {
        items: items.map((item: any) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      },
      {
        onSuccess: (order: any) => {
          clearCart();
          router.push(`/orders/${order.id}`);
        },
      },
    );
  }

  return {
    placeOrder,
    isPending: createOrder.isPending,
    isError: createOrder.isError,
    error: createOrder.error,
  };
}
