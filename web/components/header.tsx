"use client";

import { useCart } from "@/features/cart/context/cart-context";
import Link from "next/link";

export function Header() {
  const { itemCount, isHydrated } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-gray-900"
        >
          MiniStore
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-gray-600 transition hover:text-gray-900"
          >
            Products
          </Link>

          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-50"
          >
            <span>Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-900 px-1.5 text-xs font-semibold text-white">
              {isHydrated ? itemCount : 0}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
