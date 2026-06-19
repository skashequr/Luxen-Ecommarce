"use client";

import { useState } from "react";
import { Save, Store, Truck, CreditCard, Bell, Globe, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { saveSettings } from "@/server/actions/settings";
import type { StoreSettings } from "@/server/services/settings";

type Tab = "store" | "shipping" | "payment" | "notifications" | "seo" | "security";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "store",         label: "Store Info",     icon: Store },
  { id: "shipping",      label: "Shipping",       icon: Truck },
  { id: "payment",       label: "Payment",        icon: CreditCard },
  { id: "notifications", label: "Notifications",  icon: Bell },
  { id: "seo",           label: "SEO",            icon: Globe },
  { id: "security",      label: "Security",       icon: Shield },
];

export function AdminSettingsClient({ initial }: { initial: StoreSettings }) {
  const [tab, setTab] = useState<Tab>("store");
  const [saved, setSaved] = useState(false);

  const [store, setStore] = useState({
    storeName: "Luxen", tagline: "Bangladesh's Premium Lifestyle Brand",
    email: "info@luxen.com.bd", phone: "+880-1700-000000",
    address: "House 42, Road 5, Dhanmondi, Dhaka 1205",
    facebook: "https://facebook.com/luxenbd", instagram: "https://instagram.com/luxenbd",
    youtube: "", whatsapp: "+8801700000000",
    logo: "/images/logo.png", favicon: "/favicon.ico",
    currency: "BDT", currencySymbol: "৳",
    ...(initial.store as Record<string, string>),
  });

  const [shipping, setShipping] = useState({
    freeShippingThreshold: "2000",
    defaultShippingCost: "120",
    insideDhaka: "80",
    outsideDhaka: "150",
    courier1: true, courier2: true, courier3: false, courier4: false,
    expressDelivery: true, expressCharge: "200",
    ...(initial.shipping as Record<string, unknown>),
  });

  const [payment, setPayment] = useState({
    bkash: true, nagad: true, rocket: true, cod: true, visa: true, mastercard: true,
    sslcommerz: false, bkashMerchant: "01700000000", nagadMerchant: "01700000000",
    ...(initial.payment as Record<string, unknown>),
  });

  const [notif, setNotif] = useState({
    emailNewOrder: true, emailOrderShipped: true, emailLowStock: true,
    smsNewOrder: false, smsOrderStatus: true,
    lowStockThreshold: "10",
    ...(initial.notifications as Record<string, unknown>),
  });

  const [seo, setSeo] = useState({
    metaTitle: "Luxen — Premium Lifestyle & Fashion Store Bangladesh",
    metaDesc: "Discover Bangladesh's most premium collection of watches, bags, perfumes and lifestyle accessories.",
    ogImage: "/images/og-image.jpg",
    googleAnalytics: "G-XXXXXXXXXX",
    facebookPixel: "",
    ...(initial.seo as Record<string, string>),
  });

  const handleSave = async () => {
    await saveSettings({ store, shipping, payment, notifications: notif, seo });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inp = "w-full h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors";
  const lbl = "block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Settings</h1>
          <p className="text-muted text-sm">Configure your store settings</p>
        </div>
        <button
          onClick={handleSave}
          className={cn("flex items-center gap-2 px-4 py-2.5 font-semibold rounded-xl transition-all text-sm", saved ? "bg-green-500 text-white" : "bg-gold text-navy hover:opacity-90")}
        >
          <Save className="w-4 h-4" />
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-48 flex-shrink-0">
          <nav className="space-y-1 bg-white dark:bg-navy rounded-2xl shadow-card p-2">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left", tab === id ? "bg-gold text-navy" : "text-muted hover:bg-navy/5 dark:hover:bg-ivory/5 hover:text-navy dark:hover:text-ivory")}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white dark:bg-navy rounded-2xl shadow-card p-6">

          {tab === "store" && (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-5">Store Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={lbl}>Store Name</label><input value={store.storeName} onChange={(e) => setStore((p) => ({ ...p, storeName: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Tagline</label><input value={store.tagline} onChange={(e) => setStore((p) => ({ ...p, tagline: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Contact Email</label><input type="email" value={store.email} onChange={(e) => setStore((p) => ({ ...p, email: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Phone</label><input value={store.phone} onChange={(e) => setStore((p) => ({ ...p, phone: e.target.value }))} className={inp} /></div>
                <div className="col-span-2"><label className={lbl}>Address</label><input value={store.address} onChange={(e) => setStore((p) => ({ ...p, address: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Facebook URL</label><input value={store.facebook} onChange={(e) => setStore((p) => ({ ...p, facebook: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Instagram URL</label><input value={store.instagram} onChange={(e) => setStore((p) => ({ ...p, instagram: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>YouTube URL</label><input value={store.youtube} onChange={(e) => setStore((p) => ({ ...p, youtube: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>WhatsApp Number</label><input value={store.whatsapp} onChange={(e) => setStore((p) => ({ ...p, whatsapp: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Currency Symbol</label><input value={store.currencySymbol} onChange={(e) => setStore((p) => ({ ...p, currencySymbol: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Currency Code</label><input value={store.currency} onChange={(e) => setStore((p) => ({ ...p, currency: e.target.value }))} className={inp} /></div>
              </div>
            </div>
          )}

          {tab === "shipping" && (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-5">Shipping Settings</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={lbl}>Free Shipping Threshold (৳)</label><input type="number" value={shipping.freeShippingThreshold} onChange={(e) => setShipping((p) => ({ ...p, freeShippingThreshold: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Default Shipping Cost (৳)</label><input type="number" value={shipping.defaultShippingCost} onChange={(e) => setShipping((p) => ({ ...p, defaultShippingCost: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Inside Dhaka (৳)</label><input type="number" value={shipping.insideDhaka} onChange={(e) => setShipping((p) => ({ ...p, insideDhaka: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Outside Dhaka (৳)</label><input type="number" value={shipping.outsideDhaka} onChange={(e) => setShipping((p) => ({ ...p, outsideDhaka: e.target.value }))} className={inp} /></div>
              </div>
              <div className="border-t border-navy/10 dark:border-ivory/10 pt-4">
                <p className={lbl}>Courier Partners</p>
                <div className="grid grid-cols-2 gap-3">
                  {[["courier1", "Steadfast"], ["courier2", "Pathao"], ["courier3", "RedX"], ["courier4", "Sundarban"]].map(([key, label]) => (
                    <label key={key} className="flex items-center gap-3 p-3 rounded-xl border border-navy/10 dark:border-ivory/10 cursor-pointer hover:border-gold/30 transition-colors">
                      <input type="checkbox" checked={shipping[key as keyof typeof shipping] as boolean} onChange={(e) => setShipping((p) => ({ ...p, [key]: e.target.checked }))} className="accent-gold w-4 h-4" />
                      <span className="text-sm font-medium">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-3 p-3 rounded-xl border border-navy/10 dark:border-ivory/10 cursor-pointer flex-1 hover:border-gold/30 transition-colors">
                  <input type="checkbox" checked={shipping.expressDelivery} onChange={(e) => setShipping((p) => ({ ...p, expressDelivery: e.target.checked }))} className="accent-gold w-4 h-4" />
                  <span className="text-sm font-medium">Express Delivery</span>
                </label>
                {shipping.expressDelivery && (
                  <div className="flex-1">
                    <label className={lbl}>Express Charge (৳)</label>
                    <input type="number" value={shipping.expressCharge} onChange={(e) => setShipping((p) => ({ ...p, expressCharge: e.target.value }))} className={inp} />
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "payment" && (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-5">Payment Methods</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["bkash", "bKash"], ["nagad", "Nagad"], ["rocket", "Rocket"],
                  ["cod", "Cash on Delivery"], ["visa", "Visa Card"], ["mastercard", "Mastercard"],
                  ["sslcommerz", "SSLCommerz"],
                ].map(([key, label]) => (
                  <label key={key} className={cn("flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors", payment[key as keyof typeof payment] ? "border-gold/30 bg-gold/5" : "border-navy/10 dark:border-ivory/10 hover:border-gold/20")}>
                    <input type="checkbox" checked={payment[key as keyof typeof payment] as boolean} onChange={(e) => setPayment((p) => ({ ...p, [key]: e.target.checked }))} className="accent-gold w-4 h-4" />
                    <span className="text-sm font-medium">{label}</span>
                  </label>
                ))}
              </div>
              <div className="border-t border-navy/10 dark:border-ivory/10 pt-4 grid grid-cols-2 gap-4">
                <div><label className={lbl}>bKash Merchant Number</label><input value={payment.bkashMerchant} onChange={(e) => setPayment((p) => ({ ...p, bkashMerchant: e.target.value }))} className={inp} /></div>
                <div><label className={lbl}>Nagad Merchant Number</label><input value={payment.nagadMerchant} onChange={(e) => setPayment((p) => ({ ...p, nagadMerchant: e.target.value }))} className={inp} /></div>
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-5">Notification Settings</h2>
              <div className="space-y-3">
                <p className="text-xs font-bold text-muted uppercase tracking-wide">Email Notifications</p>
                {[["emailNewOrder", "New Order Placed"], ["emailOrderShipped", "Order Shipped"], ["emailLowStock", "Low Stock Alert"]].map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between p-3 rounded-xl border border-navy/10 dark:border-ivory/10 cursor-pointer hover:border-gold/30 transition-colors">
                    <span className="text-sm font-medium">{label}</span>
                    <input type="checkbox" checked={notif[key as keyof typeof notif] as boolean} onChange={(e) => setNotif((p) => ({ ...p, [key]: e.target.checked }))} className="accent-gold w-4 h-4" />
                  </label>
                ))}
                <p className="text-xs font-bold text-muted uppercase tracking-wide mt-4">SMS Notifications</p>
                {[["smsNewOrder", "New Order Placed"], ["smsOrderStatus", "Order Status Change"]].map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between p-3 rounded-xl border border-navy/10 dark:border-ivory/10 cursor-pointer hover:border-gold/30 transition-colors">
                    <span className="text-sm font-medium">{label}</span>
                    <input type="checkbox" checked={notif[key as keyof typeof notif] as boolean} onChange={(e) => setNotif((p) => ({ ...p, [key]: e.target.checked }))} className="accent-gold w-4 h-4" />
                  </label>
                ))}
                <div><label className={lbl}>Low Stock Threshold</label><input type="number" value={notif.lowStockThreshold} onChange={(e) => setNotif((p) => ({ ...p, lowStockThreshold: e.target.value }))} min={1} className={inp} /></div>
              </div>
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-5">SEO Settings</h2>
              <div><label className={lbl}>Meta Title</label><input value={seo.metaTitle} onChange={(e) => setSeo((p) => ({ ...p, metaTitle: e.target.value }))} className={inp} /></div>
              <div><label className={lbl}>Meta Description</label><textarea value={seo.metaDesc} onChange={(e) => setSeo((p) => ({ ...p, metaDesc: e.target.value }))} rows={3} className={cn(inp, "!h-auto py-2 resize-none")} /></div>
              <div><label className={lbl}>OG Image URL</label><input value={seo.ogImage} onChange={(e) => setSeo((p) => ({ ...p, ogImage: e.target.value }))} className={inp} /></div>
              <div><label className={lbl}>Google Analytics ID</label><input value={seo.googleAnalytics} onChange={(e) => setSeo((p) => ({ ...p, googleAnalytics: e.target.value }))} placeholder="G-XXXXXXXXXX" className={cn(inp, "font-mono")} /></div>
              <div><label className={lbl}>Facebook Pixel ID</label><input value={seo.facebookPixel} onChange={(e) => setSeo((p) => ({ ...p, facebookPixel: e.target.value }))} placeholder="XXXXXXXXXXXXXXXX" className={cn(inp, "font-mono")} /></div>
            </div>
          )}

          {tab === "security" && (
            <div className="space-y-4">
              <h2 className="font-bold text-lg mb-5">Security Settings</h2>
              <div className="p-4 bg-gold/10 rounded-xl border border-gold/20">
                <p className="font-semibold text-sm mb-1">Admin Credentials</p>
                <p className="text-xs text-muted">Change your admin email and password below. Make sure to use a strong password.</p>
              </div>
              <div><label className={lbl}>Admin Email</label><input type="email" defaultValue="admin@luxen.com.bd" className={inp} /></div>
              <div><label className={lbl}>Current Password</label><input type="password" placeholder="••••••••" className={inp} /></div>
              <div><label className={lbl}>New Password</label><input type="password" placeholder="Min 8 characters" className={inp} /></div>
              <div><label className={lbl}>Confirm New Password</label><input type="password" placeholder="Repeat new password" className={inp} /></div>
              <div className="border-t border-navy/10 dark:border-ivory/10 pt-4">
                <p className={lbl}>Security Features</p>
                {[["Two-Factor Authentication", "Add extra security to your admin account"], ["Login Attempt Limit", "Lock account after 5 failed attempts"]].map(([label, desc]) => (
                  <label key={label} className="flex items-start justify-between gap-4 p-3 rounded-xl border border-navy/10 dark:border-ivory/10 cursor-pointer hover:border-gold/30 transition-colors mb-2">
                    <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted">{desc}</p></div>
                    <input type="checkbox" defaultChecked className="accent-gold w-4 h-4 mt-0.5" />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
