import { AdminDeliveryClient, type DeliveryOrderRow } from "@/components/admin/delivery-client";
import { getOrders } from "@/server/services/orders";

export const metadata = { title: "Delivery | Luxen Admin" };

export default async function AdminDeliveryPage() {
  const orders = await getOrders();
  const rows: DeliveryOrderRow[] = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customer: order.shippingAddress.fullName,
    phone: order.shippingAddress.phone,
    address: [order.shippingAddress.area, order.shippingAddress.city, order.shippingAddress.district]
      .filter(Boolean)
      .join(", "),
    items: order.items.reduce((sum, item) => sum + item.quantity, 0),
    total: order.total,
    status: order.status,
    date: order.createdAt,
    courier: order.courier ?? "",
    trackingNumber: order.trackingNumber ?? "",
    estimatedDelivery: order.estimatedDelivery,
  }));
  return <AdminDeliveryClient initialOrders={rows} />;
}
