"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, Users, ShoppingCart, DollarSign, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

const MONTHLY = [
  { month: "Jan", revenue: 145000, orders: 28, visitors: 3200 },
  { month: "Feb", revenue: 168000, orders: 34, visitors: 3800 },
  { month: "Mar", revenue: 192000, orders: 41, visitors: 4500 },
  { month: "Apr", revenue: 178000, orders: 37, visitors: 4200 },
  { month: "May", revenue: 215000, orders: 48, visitors: 5100 },
  { month: "Jun", revenue: 248000, orders: 56, visitors: 5800 },
];

const CAT_REVENUE = [
  { name: "Watches",     revenue: 780000, pct: 35 },
  { name: "Bags",        revenue: 420000, pct: 19 },
  { name: "Perfumes",    revenue: 310000, pct: 14 },
  { name: "Wallets",     revenue: 265000, pct: 12 },
  { name: "Apparel",     revenue: 220000, pct: 10 },
  { name: "Others",      revenue: 220000, pct: 10 },
];

const TOP_PRODUCTS = [
  { name: "Luxen Prestige Chronograph", sales: 124, revenue: 1550000 },
  { name: "Oud Royal Perfume 100ml",    sales: 98,  revenue: 686000 },
  { name: "Gold Leather Bifold",        sales: 87,  revenue: 278400 },
  { name: "Premium Tote Bag",           sales: 72,  revenue: 504000 },
  { name: "Heritage Slim Watch",        sales: 65,  revenue: 578500 },
];

const TRAFFIC = [
  { source: "Organic Search", pct: 38, color: "bg-blue-500" },
  { source: "Direct",         pct: 25, color: "bg-gold" },
  { source: "Social Media",   pct: 20, color: "bg-purple-500" },
  { source: "Referral",       pct: 12, color: "bg-green-500" },
  { source: "Email",          pct: 5,  color: "bg-orange-500" },
];

type Period = "7d" | "30d" | "90d" | "1y";

export function AdminAnalyticsClient() {
  const [period, setPeriod] = useState<Period>("30d");

  const maxRevenue = Math.max(...MONTHLY.map((m) => m.revenue));
  const maxOrders  = Math.max(...MONTHLY.map((m) => m.orders));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Analytics</h1>
          <p className="text-muted text-sm">Store performance overview</p>
        </div>
        <div className="flex gap-1 bg-white dark:bg-navy rounded-xl shadow-card p-1">
          {(["7d", "30d", "90d", "1y"] as Period[]).map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={cn("px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors", period === p ? "bg-gold text-navy" : "text-muted hover:text-navy dark:hover:text-ivory")}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Revenue",    value: formatPrice(2456800), change: 18.5, up: true,  icon: DollarSign },
          { label: "Total Orders",     value: "348",                change: 12.3, up: true,  icon: ShoppingCart },
          { label: "Unique Visitors",  value: "26,600",             change: 24.1, up: true,  icon: Eye },
          { label: "Conversion Rate",  value: "3.4%",               change: 0.8,  up: true,  icon: TrendingUp },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center">
                <kpi.icon className="w-5 h-5 text-gold" />
              </div>
              <div className={cn("flex items-center gap-1 text-xs font-semibold", kpi.up ? "text-green-600" : "text-red-500")}>
                {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {kpi.change}%
              </div>
            </div>
            <p className="text-2xl font-bold">{kpi.value}</p>
            <p className="text-xs text-muted mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
          <h2 className="font-bold text-base mb-5">Monthly Revenue</h2>
          <div className="flex items-end gap-3 h-48">
            {MONTHLY.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center" style={{ height: "160px" }}>
                  <div
                    className="w-full bg-gold/20 hover:bg-gold/40 rounded-t-lg transition-colors cursor-pointer relative group"
                    style={{ height: `${(m.revenue / maxRevenue) * 100}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-navy text-ivory text-xs px-2 py-1 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {formatPrice(m.revenue)}
                    </div>
                    <div className="w-full h-1 bg-gold rounded-t-lg absolute bottom-0" />
                  </div>
                </div>
                <span className="text-xs text-muted font-semibold">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
          <h2 className="font-bold text-base mb-5">Traffic Sources</h2>
          <div className="space-y-4">
            {TRAFFIC.map((t) => (
              <div key={t.source}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>{t.source}</span>
                  <span className="font-semibold">{t.pct}%</span>
                </div>
                <div className="h-2 bg-navy/10 dark:bg-ivory/10 rounded-full overflow-hidden">
                  <div className={cn("h-full rounded-full", t.color)} style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Orders Chart */}
        <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
          <h2 className="font-bold text-base mb-5">Monthly Orders</h2>
          <div className="flex items-end gap-3 h-40">
            {MONTHLY.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center" style={{ height: "120px" }}>
                  <div
                    className="w-full bg-navy/10 dark:bg-ivory/10 hover:bg-gold/20 rounded-t-lg transition-colors cursor-pointer group relative"
                    style={{ height: `${(m.orders / maxOrders) * 100}%` }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-navy text-ivory text-xs px-2 py-0.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      {m.orders} orders
                    </div>
                  </div>
                </div>
                <span className="text-xs text-muted font-semibold">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Revenue */}
        <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
          <h2 className="font-bold text-base mb-5">Revenue by Category</h2>
          <div className="space-y-3">
            {CAT_REVENUE.map((c) => (
              <div key={c.name}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>{c.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted text-xs">{c.pct}%</span>
                    <span className="font-semibold text-gold">{formatPrice(c.revenue)}</span>
                  </div>
                </div>
                <div className="h-1.5 bg-navy/10 dark:bg-ivory/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gold rounded-full" style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-5 lg:col-span-2">
          <h2 className="font-bold text-base mb-4">Top Selling Products</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-navy/5 dark:border-ivory/5">
                <th className="pb-3 font-semibold text-muted text-xs uppercase tracking-wide">#</th>
                <th className="pb-3 font-semibold text-muted text-xs uppercase tracking-wide">Product</th>
                <th className="pb-3 font-semibold text-muted text-xs uppercase tracking-wide text-center">Units Sold</th>
                <th className="pb-3 font-semibold text-muted text-xs uppercase tracking-wide text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
              {TOP_PRODUCTS.map((p, i) => (
                <tr key={p.name} className="hover:bg-gold/5 transition-colors">
                  <td className="py-3 text-muted font-semibold">{i + 1}</td>
                  <td className="py-3 font-medium">{p.name}</td>
                  <td className="py-3 text-center font-semibold">{p.sales}</td>
                  <td className="py-3 text-right font-bold text-gold">{formatPrice(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
