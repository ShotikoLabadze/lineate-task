"use client";

import { formatPrice } from "@/lib/format";

interface CartSummaryProps {
  subtotalCents: number;
  totalCents: number;
  isPending: boolean;
  onPlaceOrder: () => void;
}

export function CartSummary({
  subtotalCents,
  totalCents,
  isPending,
  onPlaceOrder,
}: CartSummaryProps) {
  return (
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
        onClick={onPlaceOrder}
        disabled={isPending}
        className="w-full rounded-lg bg-gray-900 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {isPending ? "Placing Order..." : "Place Order"}
      </button>
    </div>
  );
}
