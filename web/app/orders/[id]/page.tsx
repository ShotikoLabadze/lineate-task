import { OrderConfirmation } from "@/features/orders/components/OrderConfirmation";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <OrderConfirmation orderId={id} />;
}
