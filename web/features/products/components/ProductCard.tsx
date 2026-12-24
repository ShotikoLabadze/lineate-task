"use client";

import { useCart } from "@/features/cart/context/cart-context";
import { formatPrice } from "@/lib/format";
import { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { items, addItem } = useCart();

  const cartItem = items.find((item: any) => item.product.id === product.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;

  const isOutOfStock = product.stock === 0;
  const isMaxInCart = inCartQty >= product.stock;

  function renderStockBadge() {
    if (isOutOfStock) {
      return (
        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
          Out of Stock
        </span>
      );
    }

    if (product.stock <= 3) {
      return (
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
          Only {product.stock} left
        </span>
      );
    }

    return (
      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        In Stock ({product.stock})
      </span>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-48 w-full bg-gray-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-gray-900">
            {product.name}
          </h3>
          {renderStockBadge()}
        </div>

        <p className="mb-4 line-clamp-2 flex-1 text-sm text-gray-600">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(product.priceCents)}
          </span>

          <button
            onClick={() => addItem(product)}
            disabled={isOutOfStock || isMaxInCart}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isOutOfStock
              ? "Out of Stock"
              : isMaxInCart
                ? `Max in Cart (${inCartQty})`
                : inCartQty > 0
                  ? `Add (${inCartQty} in cart)`
                  : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
