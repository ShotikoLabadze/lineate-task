"use client";

import { useCart } from "@/features/cart/context/cart-context";
import { useCreateOrder } from "@/features/orders/hooks/UseOrders";
import { formatPrice } from "@/lib/format";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function CartView() {
  const router = useRouter();
  const {
    items,
    isHydrated,
    subtotalCents,
    totalCents,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const createOrder = useCreateOrder();

  function handlePlaceOrder() {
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

  if (!isHydrated) {
    return <div className="h-40 animate-pulse rounded-xl bg-gray-100" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <h1 className="text-xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-600">
          Looks like you haven&apos;t added any products yet.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold tracking-tight text-gray-900">
        Shopping Cart
      </h1>

      {createOrder.isError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Could not place order</p>
          <p className="mt-1">{(createOrder.error as Error)?.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item: any) => (
            <div
              key={item.product.id}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="h-20 w-20 rounded-lg bg-gray-100 object-cover"
                />
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {item.product.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {formatPrice(item.product.priceCents)} each
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Available stock: {item.product.stock}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-lg border border-gray-200">
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    disabled={item.quantity <= 1}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.product.stock}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <span className="w-20 text-right font-semibold text-gray-900">
                  {formatPrice(item.product.priceCents * item.quantity)}
                </span>

                <button
                  onClick={() => removeItem(item.product.id)}
                  className="text-sm font-medium text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Order Summary
          </h2>

          <div className="space-y-3 border-b border-gray-200 pb-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(subtotalCents)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>Free</span>
            </div>
          </div>

          <div className="my-4 flex justify-between text-base font-bold text-gray-900">
            <span>Total</span>
            <span>{formatPrice(totalCents)}</span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={createOrder.isPending}
            className="w-full rounded-lg bg-gray-900 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {createOrder.isPending ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
