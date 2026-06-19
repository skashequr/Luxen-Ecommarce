"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Truck } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { updateOrderDelivery } from "@/server/actions/orders";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export interface DeliveryOrderRow {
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
  estimatedDelivery?: string;
}

const ORDER_COLORS: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  returned: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const ALL_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "returned", "cancelled"];

export function AdminDeliveryClient({ initialOrders }: { initialOrders: DeliveryOrderRow[] }) {
  const router = useRouter();
  const [orders, setOrders] = useState<DeliveryOrderRow[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [drafts, setDrafts] = useState<Record<string, { courier: string; trackingNumber: string; estimatedDelivery: string; status: OrderStatus }>>(
    Object.fromEntries(initialOrders.map((order) => [
      order.id,
      {
        courier: order.courier || "",
        trackingNumber: order.trackingNumber || "",
        estimatedDelivery: order.estimatedDelivery ? order.estimatedDelivery.slice(0, 10) : "",
        status: order.status,
      },
    ]))
  );
  const [savingIds, setSavingIds] = useState<string[]>([]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.address.toLowerCase().includes(query) ||
        order.courier.toLowerCase().includes(query) ||
        order.trackingNumber.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const isSaving = (id: string) => savingIds.includes(id);

  const setDraft = (id: string, field: keyof typeof drafts[string], value: string | OrderStatus) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const saveDelivery = async (id: string) => {
    const draft = drafts[id];
    if (!draft) return;

    const payload = {
      courier: draft.courier.trim() || undefined,
      trackingNumber: draft.trackingNumber.trim() || undefined,
      estimatedDelivery: draft.estimatedDelivery ? `${draft.estimatedDelivery}T00:00:00.000Z` : undefined,
      status: draft.status,
    };

    setSavingIds((prev) => [...prev, id]);
    const result = await updateOrderDelivery(id, payload);
    setSavingIds((prev) => prev.filter((item) => item !== id));

    if (result.ok) {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id
            ? {
                ...order,
                courier: draft.courier,
                trackingNumber: draft.trackingNumber,
                estimatedDelivery: draft.estimatedDelivery,
                status: draft.status,
              }
            : order
        )
      );
      toast.success("Delivery details updated.");
      router.refresh();
    } else {
      toast.error("Could not update delivery details.");
    }
  };

  const quickStatus = async (id: string, status: OrderStatus) => {
    setDraft(id, "status", status);
    await saveDelivery(id);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Delivery Management</h1>
          <p className="text-muted text-sm">Manage courier details, tracking numbers and estimated delivery dates for each order.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted">
          <Truck className="w-4 h-4" />
          {filteredOrders.length} orders shown
        </div>
      </div>

      <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-4 mb-6">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px_220px] items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders, courier, tracking..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "all")}
            className="h-11 px-4 rounded-2xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold transition-colors"
          >
            <option value="all">All statuses</option>
            {ALL_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-navy rounded-2xl shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-navy/5 dark:bg-ivory/5 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Delivery</th>
              <th className="px-4 py-3">Estimated</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-16 text-muted">No delivery orders match your search.</td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const draft = drafts[order.id];
                const saving = isSaving(order.id);
                return (
                  <tr key={order.id} className="hover:bg-gold/5 transition-colors">
                    <td className="px-4 py-4 max-w-[260px]">
                      <p className="font-mono font-bold text-xs">{order.orderNumber}</p>
                      <p className="text-xs text-muted">{order.items} item(s) · {formatPrice(order.total)}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium">{order.customer}</p>
                      <p className="text-xs text-muted">{order.phone}</p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="grid gap-2">
                        <input
                          value={draft.courier}
                          onChange={(e) => setDraft(order.id, "courier", e.target.value)}
                          placeholder="Courier"
                          className="h-10 w-full px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                        />
                        <input
                          value={draft.trackingNumber}
                          onChange={(e) => setDraft(order.id, "trackingNumber", e.target.value)}
                          placeholder="Tracking #"
                          className="h-10 w-full px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="date"
                        value={draft.estimatedDelivery}
                        onChange={(e) => setDraft(order.id, "estimatedDelivery", e.target.value)}
                        className="h-10 w-full px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={draft.status}
                        onChange={(e) => setDraft(order.id, "status", e.target.value as OrderStatus)}
                        className={cn("h-10 w-full rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors capitalize", ORDER_COLORS[draft.status])}
                      >
                        {ALL_STATUSES.map((status) => (
                          <option key={status} value={status} className="capitalize">{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => saveDelivery(order.id)}
                          className="h-10 rounded-xl bg-gold text-navy text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-70"
                        >
                          {saving ? "Saving..." : "Save"}
                        </button>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => quickStatus(order.id, "shipped")}
                            disabled={saving}
                            className="h-9 rounded-xl bg-indigo-100 text-indigo-700 text-xs font-semibold hover:bg-indigo-200 transition-colors disabled:opacity-70"
                          >
                            Shipped
                          </button>
                          <button
                            type="button"
                            onClick={() => quickStatus(order.id, "delivered")}
                            disabled={saving}
                            className="h-9 rounded-xl bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200 transition-colors disabled:opacity-70"
                          >
                            Delivered
                          </button>
                          <button
                            type="button"
                            onClick={() => quickStatus(order.id, "cancelled")}
                            disabled={saving}
                            className="h-9 rounded-xl bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition-colors disabled:opacity-70"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
