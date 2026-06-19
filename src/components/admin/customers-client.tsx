"use client";

import { useState } from "react";
import { Search, Eye, Star, X } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  orders: number;
  totalSpent: number;
  loyaltyPoints: number;
  joinedAt: string;
  lastOrder: string;
  status: "active" | "inactive";
}

type Customer = AdminCustomerRow;

export function AdminCustomersClient({ customers }: { customers: AdminCustomerRow[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q);
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);
  const activeCount = customers.filter((c) => c.status === "active").length;
  const totalOrders = customers.reduce((s, c) => s + c.orders, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Customers</h1>
          <p className="text-muted text-sm">
            {customers.length} total &nbsp;·&nbsp; {activeCount} active &nbsp;·&nbsp;
            Lifetime revenue: <span className="text-gold font-semibold">{formatPrice(totalRevenue)}</span>
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Customers", value: customers.length.toString(), color: "text-navy dark:text-ivory" },
          { label: "Active", value: activeCount.toString(), color: "text-green-600" },
          { label: "Avg. Order Value", value: formatPrice(totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0), color: "text-gold" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-navy rounded-2xl shadow-card p-4 text-center">
            <p className={cn("text-2xl font-bold", stat.color)}>{stat.value}</p>
            <p className="text-xs text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-navy rounded-2xl p-4 shadow-card mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or phone..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
          className="h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold"
        >
          <option value="all">All Customers</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-navy rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy/5 dark:bg-ivory/5 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Customer</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">City</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-center">Orders</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-right">Total Spent</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-center">Points</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Last Order</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-gold/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-gold font-bold text-xs">
                          {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs">{c.city}</td>
                  <td className="px-4 py-3 text-center font-semibold">{c.orders}</td>
                  <td className="px-4 py-3 text-right font-bold text-gold">{formatPrice(c.totalSpent)}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="w-3 h-3 text-gold fill-gold" />
                      <span className="font-semibold text-xs">{c.loyaltyPoints}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{c.lastOrder ? formatDate(c.lastOrder) : "—"}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      "text-xs font-semibold px-2 py-0.5 rounded-full capitalize",
                      c.status === "active"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                    )}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setViewCustomer(c)}
                      className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-navy/5 dark:border-ivory/5 text-xs text-muted">
          Showing {filtered.length} of {customers.length} customers
        </div>
      </div>

      {/* Customer Detail Modal */}
      {viewCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setViewCustomer(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
              <h3 className="font-bold text-lg">Customer Profile</h3>
              <button onClick={() => setViewCustomer(null)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-gold font-bold text-xl">
                    {viewCustomer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="font-bold text-lg">{viewCustomer.name}</p>
                  <p className="text-muted text-sm">{viewCustomer.email}</p>
                  <p className="text-muted text-sm">{viewCustomer.phone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "City", value: viewCustomer.city || "—" },
                  { label: "Joined", value: viewCustomer.joinedAt ? formatDate(viewCustomer.joinedAt) : "—" },
                  { label: "Total Orders", value: String(viewCustomer.orders) },
                  { label: "Last Order", value: viewCustomer.lastOrder ? formatDate(viewCustomer.lastOrder) : "—" },
                  { label: "Total Spent", value: formatPrice(viewCustomer.totalSpent) },
                  { label: "Loyalty Points", value: `⭐ ${viewCustomer.loyaltyPoints}` },
                ].map((item) => (
                  <div key={item.label} className="bg-navy/5 dark:bg-ivory/5 rounded-xl p-3">
                    <p className="text-xs text-muted mb-1">{item.label}</p>
                    <p className="font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
