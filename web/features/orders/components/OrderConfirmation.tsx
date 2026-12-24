"use client";

import { formatPrice } from "@/lib/format";
import Link from "next/link";
import { useOrder } from "../hooks/UseOrders";

interface OrderConfirmationProps {
  orderId: string;
}

export function OrderConfirmation({ orderId }: OrderConfirmationProps) {
  const { data: order, isLoading, isError, error } = useOrder(orderId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
        <h1 className="text-lg font-semibold">Order not found</h1>
        <p className="mt-1 text-sm">
          {(error as Error)?.message ?? "We could not load this order."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Order Confirmed
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Thank you for your purchase!
            </p>
          </div>

          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            {order.status}
          </span>
        </div>

        <div className="mb-6 rounded-lg bg-gray-50 p-4 text-sm">
          <p className="text-gray-500">Order ID</p>
          <p className="mt-0.5 break-all font-mono font-medium text-gray-900">
            {order.id}
          </p>
        </div>

        <h2 className="mb-4 text-base font-semibold text-gray-900">
          Order Items
        </h2>

        <div className="divide-y divide-gray-200 border-b border-gray-200">
          {order.items.map((item: any) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 py-4 text-sm"
            >
              <div>
                <p className="font-medium text-gray-900">
                  {item.product?.name ?? "Product"}
                </p>
                <p className="text-gray-500">
                  {formatPrice(item.unitPriceCents)} × {item.quantity}
                </p>
              </div>

              <span className="font-semibold text-gray-900">
                {formatPrice(item.unitPriceCents * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotalCents)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-gray-900">
            <span>Total</span>
            <span>{formatPrice(order.totalCents)}</span>
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="block w-full rounded-lg bg-gray-900 py-3 text-center text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
