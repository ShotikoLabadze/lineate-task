"use client";

import { CartItem, Product } from "@/lib/types";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

const STORAGE_KEY = "mini_ecommerce_cart";

const CartContext = createContext<any>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setItems(JSON.parse(saved));
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, isHydrated]);

  function addItem(product: Product) {
    if (product.stock <= 0) return;

    const existing = items.find((item) => item.product.id === product.id);

    if (!existing) {
      setItems([...items, { product, quantity: 1 }]);
      return;
    }

    if (existing.quantity >= product.stock) return;

    setItems(
      items.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  function removeItem(productId: string) {
    setItems(items.filter((item) => item.product.id !== productId));
  }

  function updateQuantity(productId: string, quantity: number) {
    setItems(
      items.map((item) => {
        if (item.product.id !== productId) return item;

        let newQty = quantity;
        if (newQty < 1) newQty = 1;
        if (newQty > item.product.stock) newQty = item.product.stock;

        return { ...item, quantity: newQty };
      }),
    );
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0,
  );
  const totalCents = subtotalCents;

  return (
    <CartContext.Provider
      value={{
        items,
        isHydrated,
        itemCount,
        subtotalCents,
        totalCents,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
