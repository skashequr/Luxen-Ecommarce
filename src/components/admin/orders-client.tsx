"use client";

import { useState } from "react";
import { Search, Eye, Truck, X, Plus } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { updateOrderStatus, createAdminOrder } from "@/server/actions/orders";
import { toast } from "@/components/ui/toaster";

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
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    area: "",
    district: "",
    itemName: "",
    itemQuantity: "1",
    itemPrice: "",
    subtotal: "",
    discount: "0",
    shipping: "0",
    paymentMethod: "cash_on_delivery",
    status: "pending",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleAddOrder = async () => {
    try {
      setIsSubmitting(true);
      const itemQuantity = parseInt(formData.itemQuantity) || 1;
      const itemPrice = parseFloat(formData.itemPrice) || 0;
      const subtotal = itemQuantity * itemPrice;
      const discount = parseFloat(formData.discount) || 0;
      const shipping = parseFloat(formData.shipping) || 0;
      const total = subtotal - discount + shipping;

      const result = await createAdminOrder({
        fullName: formData.fullName,
        email: formData.email || undefined,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        area: formData.area || undefined,
        district: formData.district || undefined,
        items: [{
          name: formData.itemName,
          quantity: itemQuantity,
          price: itemPrice,
        }],
        subtotal,
        discount: discount || undefined,
        shipping: shipping || undefined,
        total,
        paymentMethod: formData.paymentMethod,
        status: formData.status as OrderStatus,
      });

      if (result.ok) {
        toast(`Order ${result.orderNumber} created successfully!`, "success");
        setShowAddOrder(false);
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          address: "",
          city: "",
          area: "",
          district: "",
          itemName: "",
          itemQuantity: "1",
          itemPrice: "",
          subtotal: "",
          discount: "0",
          shipping: "0",
          paymentMethod: "cash_on_delivery",
          status: "pending",
        });
      } else {
        toast(result.error || "Failed to create order", "error");
      }
    } catch (e) {
      toast("Error creating order", "error");
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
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
        <button
          onClick={() => setShowAddOrder(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Order
        </button>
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

      {/* Add Order Modal */}
      {showAddOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setShowAddOrder(false)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10 sticky top-0 bg-white dark:bg-navy">
              <h3 className="font-bold text-lg">Create Manual Order</h3>
              <button onClick={() => setShowAddOrder(false)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Customer Info */}
                <div className="col-span-2">
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Full Name *</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Customer name"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="customer@example.com"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Phone *</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="01X XXXXXX"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                {/* Address */}
                <div className="col-span-2">
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Address *</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Street address"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">City *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="City"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">District</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="District"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Area</label>
                  <input
                    type="text"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    placeholder="Area"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                {/* Item Info */}
                <div className="col-span-2 pt-3 border-t border-navy/10 dark:border-ivory/10">
                  <h4 className="font-semibold text-sm mb-3">Order Item</h4>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                    placeholder="Product name"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Quantity *</label>
                  <input
                    type="number"
                    value={formData.itemQuantity}
                    onChange={(e) => setFormData({ ...formData, itemQuantity: e.target.value })}
                    placeholder="1"
                    min="1"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Price per Item *</label>
                  <input
                    type="number"
                    value={formData.itemPrice}
                    onChange={(e) => setFormData({ ...formData, itemPrice: e.target.value })}
                    placeholder="0"
                    step="0.01"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                {/* Pricing */}
                <div className="col-span-2 pt-3 border-t border-navy/10 dark:border-ivory/10">
                  <h4 className="font-semibold text-sm mb-3">Pricing</h4>
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Discount</label>
                  <input
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    placeholder="0"
                    step="0.01"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Shipping</label>
                  <input
                    type="number"
                    value={formData.shipping}
                    onChange={(e) => setFormData({ ...formData, shipping: e.target.value })}
                    placeholder="0"
                    step="0.01"
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                {/* Payment & Status */}
                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold transition-colors"
                  >
                    <option value="cash_on_delivery">Cash on Delivery</option>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="rocket">Rocket</option>
                    <option value="card">Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-muted font-semibold uppercase tracking-wide mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold transition-colors"
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-navy/10 dark:border-ivory/10">
                <button
                  onClick={() => setShowAddOrder(false)}
                  className="flex-1 h-10 bg-navy/10 dark:bg-ivory/10 text-navy dark:text-ivory font-semibold rounded-xl hover:bg-navy/20 dark:hover:bg-ivory/20 text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddOrder}
                  disabled={isSubmitting}
                  className="flex-1 h-10 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? "Creating..." : "Create Order"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

