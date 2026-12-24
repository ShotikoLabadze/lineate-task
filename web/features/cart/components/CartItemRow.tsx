"use client";

import { formatPrice } from "@/lib/format";
import { CartItem } from "@/lib/types";

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <img
          src={item.product.imageUrl}
          alt={item.product.name}
          className="h-20 w-20 rounded-lg bg-gray-100 object-cover"
        />
        <div>
          <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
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
            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
          >
            -
          </button>
          <span className="w-10 text-center text-sm font-medium">
            {item.quantity}
          </span>
          <button
            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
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
          onClick={() => onRemove(item.product.id)}
          className="text-sm font-medium text-red-600 hover:text-red-800"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
