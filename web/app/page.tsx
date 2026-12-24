import { ProductGrid } from "@/features/products/components/ProductGrid";

export default function HomePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Products
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Browse our catalog and add items to your cart.
        </p>
      </div>

      <ProductGrid />
    </div>
  );
}
