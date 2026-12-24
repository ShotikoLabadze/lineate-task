"use client";

import Link from "next/link";
import { useCart } from "../context/cart-context";
import { useCheckout } from "../hooks/useCart";
import { CartItemRow } from "./CartItemRow";
import { CartSummary } from "./CartSummary";

export function CartView() {
  const {
    items,
    isHydrated,
    subtotalCents,
    totalCents,
    updateQuantity,
    removeItem,
  } = useCart();

  const { placeOrder, isPending, isError, error } = useCheckout();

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

      {isError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Could not place order</p>
          <p className="mt-1">{(error as Error)?.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item: any) => (
            <CartItemRow
              key={item.product.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        <CartSummary
          subtotalCents={subtotalCents}
          totalCents={totalCents}
          isPending={isPending}
          onPlaceOrder={placeOrder}
        />
      </div>
    </div>
  );
}
