"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag,
  Zap, FileText, Image, Star, Mail, BarChart3,
  Settings, LogOut, ChevronRight, FolderOpen, Truck
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Categories", href: "/admin/categories", icon: FolderOpen },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Delivery", href: "/admin/delivery", icon: Truck },
  { label: "Inventory", href: "/admin/inventory", icon: Package },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Coupons", href: "/admin/coupons", icon: Tag },
  { label: "Flash Sales", href: "/admin/flash-sales", icon: Zap },
  { label: "Blog", href: "/admin/blog", icon: FileText },
  { label: "Banners", href: "/admin/banners", icon: Image },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Email Marketing", href: "/admin/email", icon: Mail },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();

  const handleLogout = () => {
    signOut({ callbackUrl: "/admin/login" });
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <aside className="w-64 flex-shrink-0 bg-[#faf8ea] h-full flex flex-col border-r border-[#23313d]/10 shadow-[0_0_0_1px_rgba(35,49,61,0.04)]">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-[#23313d]/10">
        <div className="flex flex-col">
          <span className="font-serif text-xl font-bold text-[#23313d] tracking-[0.15em]">kidstoycastle</span>
          <span className="text-[8px] tracking-[0.25em] text-[#f6dd83] uppercase">Admin Panel</span>
        </div>
      </div>

      {/* Admin info */}
      <div className="px-4 py-3 border-b border-[#23313d]/10">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-[#a0d5e9] flex items-center justify-center flex-shrink-0">
            <span className="text-[#23313d] font-bold text-xs">A</span>
          </div>
          <div className="min-w-0">
            <p className="text-[#23313d] text-xs font-semibold truncate">Admin</p>
            <p className="text-[#23313d]/60 text-[10px] truncate">{email}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "bg-[#a0d5e9] text-[#23313d] shadow-sm"
                  : "text-[#23313d]/70 hover:bg-[#f7b3bc]/15 hover:text-[#23313d]"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-[#23313d]/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#23313d]/80 hover:bg-[#f7b3bc]/15 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
