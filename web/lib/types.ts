export type OrderStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export interface Product {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPriceCents: number;
  product: {
    id: string;
    name: string;
  };
}

export interface Order {
  id: string;
  status: OrderStatus;
  subtotalCents: number;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderPayload {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}
