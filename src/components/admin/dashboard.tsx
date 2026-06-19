"use client";

import { TrendingUp, TrendingDown, Package, ShoppingCart, Users, DollarSign, Eye, Star } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/server/services/dashboard";

const STATUS_STYLES: Record<string, string> = {
  delivered: "bg-green-100 text-green-700",
  shipped: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  confirmed: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  returned: "bg-orange-100 text-orange-700",
  cancelled: "bg-red-100 text-red-700",
};

export function AdminDashboard({ stats }: { stats: DashboardStats }) {
  const STATS = [
    { label: "Total Revenue", value: stats.totalRevenue, change: 18.5, positive: true, icon: DollarSign, format: "currency" },
    { label: "Total Orders", value: stats.totalOrders, change: 12.3, positive: true, icon: ShoppingCart, format: "number" },
    { label: "Total Customers", value: stats.totalCustomers, change: 8.7, positive: true, icon: Users, format: "number" },
    { label: "Products", value: stats.totalProducts, change: 3.2, positive: true, icon: Package, format: "number" },
    { label: "Page Views", value: 28450, change: 24.1, positive: true, icon: Eye, format: "number" },
    { label: "Pending Reviews", value: stats.pendingReviews, change: 0.2, positive: true, icon: Star, format: "number" },
    { label: "Conversion Rate", value: 3.4, change: 0.8, positive: true, icon: TrendingUp, format: "percent" },
    { label: "Refund Rate", value: 1.2, change: -0.3, positive: false, icon: TrendingDown, format: "percent" },
  ];

  const RECENT_ORDERS = stats.recentOrders;
  const TOP_PRODUCTS = stats.topProducts;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Dashboard</h1>
          <p className="text-muted text-sm">Welcome back! Here's what's happening at Luxen.</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="px-3 py-2 border border-navy/20 rounded-lg text-sm focus:outline-none focus:border-gold bg-white dark:bg-navy dark:border-ivory/20">
            <option>Last 30 Days</option>
            <option>Last 7 Days</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {STATS.slice(0, 4).map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-navy rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-gold" />
              </div>
              <div className={cn("flex items-center gap-1 text-xs font-semibold", stat.positive ? "text-green-600" : "text-red-500")}>
                {stat.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(stat.change)}%
              </div>
            </div>
            <div className="text-2xl font-bold text-navy dark:text-ivory">
              {stat.format === "currency"
                ? formatPrice(stat.value)
                : stat.format === "percent"
                ? `${stat.value}%`
                : stat.format === "decimal"
                ? stat.value.toFixed(1)
                : stat.value.toLocaleString()}
            </div>
            <p className="text-muted text-xs mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6 mb-6">
        {/* Recent Orders */}
        <div className="bg-white dark:bg-navy rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-base">Recent Orders</h2>
            <a href="/admin/orders" className="text-xs text-gold hover:text-gold-dark transition-colors font-medium">View All</a>
          </div>
          <div className="space-y-1">
            <div className="grid grid-cols-5 text-xs font-semibold text-muted py-2 border-b border-navy/5 dark:border-ivory/5">
              <span>Order ID</span>
              <span>Customer</span>
              <span className="text-right">Amount</span>
              <span className="text-center">Status</span>
              <span className="text-right">Date</span>
            </div>
            {RECENT_ORDERS.length === 0 && (
              <p className="text-muted text-sm py-6 text-center">No orders yet.</p>
            )}
            {RECENT_ORDERS.map((order) => (
              <div key={order.id} className="grid grid-cols-5 items-center py-3 text-sm border-b border-navy/5 dark:border-ivory/5 last:border-0 hover:bg-gold/5 rounded-lg px-1 transition-colors">
                <span className="font-mono font-medium text-xs truncate">{order.orderNumber}</span>
                <span className="font-medium truncate">{order.shippingAddress.fullName}</span>
                <span className="text-right font-bold text-gold">{formatPrice(order.total)}</span>
                <span className="text-center">
                  <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full capitalize", STATUS_STYLES[order.status])}>
                    {order.status}
                  </span>
                </span>
                <span className="text-right text-xs text-muted">{formatDate(order.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white dark:bg-navy rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-base">Top Products</h2>
            <a href="/admin/products" className="text-xs text-gold hover:text-gold-dark transition-colors font-medium">View All</a>
          </div>
          <div className="space-y-4">
            {TOP_PRODUCTS.length === 0 && (
              <p className="text-muted text-sm py-6 text-center">No products yet.</p>
            )}
            {TOP_PRODUCTS.map((product, i) => (
              <div key={product.id} className="flex items-center gap-3">
                <span className="text-muted text-sm font-semibold w-5">{i + 1}</span>
                <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">🛍️</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-muted">{product.reviewCount} reviews</p>
                </div>
                <span className="text-gold font-bold text-sm">{formatPrice(product.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATS.slice(4, 8).map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-navy rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-gold" />
              </div>
              <div className={cn("flex items-center gap-1 text-xs font-semibold", stat.positive ? "text-green-600" : "text-red-500")}>
                {stat.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(stat.change)}
              </div>
            </div>
            <div className="text-2xl font-bold text-navy dark:text-ivory">
              {stat.format === "currency"
                ? formatPrice(stat.value)
                : stat.format === "percent"
                ? `${stat.value}%`
                : stat.format === "decimal"
                ? stat.value.toFixed(1)
                : stat.value.toLocaleString()}
            </div>
            <p className="text-muted text-xs mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
