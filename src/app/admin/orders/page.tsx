import { AdminOrdersClient, type AdminOrderRow } from "@/components/admin/orders-client";
import { getOrders } from "@/server/services/orders";
import type { OrderStatus } from "@/types";

export const metadata = { title: "Orders | Luxen Admin" };

export default async function AdminOrdersPage() {
  const orders = await getOrders();
  const rows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customer: o.shippingAddress.fullName,
    phone: o.shippingAddress.phone,
    address: [o.shippingAddress.area, o.shippingAddress.city, o.shippingAddress.district]
      .filter(Boolean)
      .join(", "),
    items: o.items.reduce((sum, it) => sum + it.quantity, 0),
    total: o.total,
    status: o.status as OrderStatus,
    date: o.createdAt,
    courier: o.courier ?? "",
    trackingNumber: o.trackingNumber ?? "",
    paymentMethod: o.paymentMethod,
  }));
  return <AdminOrdersClient initialOrders={rows} />;
}
