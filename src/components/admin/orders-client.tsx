"use client";

import { useState } from "react";
import { Search, Eye, Truck, X } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { updateOrderStatus } from "@/server/actions/orders";

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "returned" | "cancelled";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customer: string;
  phone: string;
  address: string;
  items: number;
  total: number;
  status: OrderStatus;
  date: string;
  courier: string;
  trackingNumber: string;
  paymentMethod: string;
}

type Order = AdminOrderRow;

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  returned: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const ALL_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "returned", "cancelled"];

export function AdminOrdersClient({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchSearch = o.orderNumber.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const updateStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    if (viewOrder?.id === id) setViewOrder((o) => o ? { ...o, status } : o);
    void updateOrderStatus(id, status);
  };

  const totalRevenue = orders.filter((o) => o.status === "delivered").reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Orders</h1>
          <p className="text-muted text-sm">
            {orders.length} total &nbsp;·&nbsp; Revenue: <span className="text-gold font-semibold">{formatPrice(totalRevenue)}</span>
          </p>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setStatusFilter("all")}
          className={cn("px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors", statusFilter === "all" ? "bg-navy text-ivory dark:bg-ivory dark:text-navy" : "bg-white dark:bg-navy text-muted hover:text-navy dark:hover:text-ivory shadow-sm")}
        >
          All ({orders.length})
        </button>
        {ALL_STATUSES.map((s) => {
          const count = orders.filter((o) => o.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn("px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors capitalize", statusFilter === s ? "bg-navy text-ivory dark:bg-ivory dark:text-navy" : "bg-white dark:bg-navy text-muted hover:text-navy dark:hover:text-ivory shadow-sm")}
            >
              {s} ({count})
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-navy rounded-2xl p-4 shadow-card mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number or customer name..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-navy rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy/5 dark:bg-ivory/5 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Order</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Customer</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Date</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-right">Total</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Payment</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-gold/5 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-xs">{order.orderNumber}</p>
                    <p className="text-xs text-muted">{order.items} item(s)</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{order.customer}</p>
                    <p className="text-xs text-muted">{order.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs">{formatDate(order.date)}</td>
                  <td className="px-4 py-3 text-right font-bold text-gold">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3 text-center">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                      className={cn("text-xs font-semibold px-2 py-1 rounded-full border-0 focus:outline-none cursor-pointer capitalize", STATUS_STYLES[order.status])}
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-white dark:bg-navy text-navy dark:text-ivory capitalize">{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{order.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewOrder(order)}
                        className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {order.trackingNumber && (
                        <button className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-muted hover:text-blue-500 transition-colors" title="Track Shipment">
                          <Truck className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-navy/5 dark:border-ivory/5 text-xs text-muted">
          Showing {filtered.length} of {orders.length} orders
        </div>
      </div>

      {/* Order Details Modal */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setViewOrder(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
              <div>
                <h3 className="font-bold text-lg font-mono">{viewOrder.orderNumber}</h3>
                <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full capitalize", STATUS_STYLES[viewOrder.status])}>
                  {viewOrder.status}
                </span>
              </div>
              <button onClick={() => setViewOrder(null)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Customer</p>
                  <p className="font-medium">{viewOrder.customer}</p>
                  <p className="text-muted text-xs">{viewOrder.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Order Date</p>
                  <p className="font-medium">{formatDate(viewOrder.date)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Delivery Address</p>
                  <p className="font-medium">{viewOrder.address}</p>
                </div>
                <div>
                  <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Payment</p>
                  <p className="font-medium">{viewOrder.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Total</p>
                  <p className="font-bold text-gold text-lg">{formatPrice(viewOrder.total)}</p>
                </div>
                {viewOrder.courier && (
                  <>
                    <div>
                      <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Courier</p>
                      <p className="font-medium">{viewOrder.courier}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">Tracking #</p>
                      <p className="font-mono font-medium text-sm">{viewOrder.trackingNumber}</p>
                    </div>
                  </>
                )}
              </div>

              <div>
                <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-2">Update Status</p>
                <div className="grid grid-cols-3 gap-2">
                  {ALL_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(viewOrder.id, s)}
                      className={cn(
                        "h-8 rounded-lg text-xs font-semibold capitalize transition-colors",
                        viewOrder.status === s
                          ? "bg-navy text-ivory dark:bg-ivory dark:text-navy"
                          : "bg-navy/5 dark:bg-ivory/5 text-muted hover:bg-navy/10 dark:hover:bg-ivory/10"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
