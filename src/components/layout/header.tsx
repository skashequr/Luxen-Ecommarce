"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search, ShoppingBag, Heart, User, Menu, X, Sun, Moon,
  Globe, ChevronDown, Phone
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import { NAV_MENU } from "@/lib/data";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);

  const { getItemCount, openCart } = useCartStore();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { isDarkMode, language, toggleDarkMode, setLanguage, isSearchOpen, openSearch, closeSearch, isMobileMenuOpen, openMobileMenu, closeMobileMenu } = useUIStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? getItemCount() : 0;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    closeMobileMenu();
    closeSearch();
    setActiveMenu(null);
  }, [pathname, closeMobileMenu, closeSearch]);

  useEffect(() => {
    if (isSearchOpen) searchRef.current?.focus();
  }, [isSearchOpen]);

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-navy text-ivory text-center py-2 px-4 text-xs font-medium">
        <span className="hidden sm:inline">
          🚚 Free shipping on orders over ৳2000 &nbsp;|&nbsp; 📞 01700-000000 &nbsp;|&nbsp; ✨ Premium Quality Guaranteed
        </span>
        <span className="sm:hidden">Free shipping over ৳2000 | ✨ Genuine Products</span>
      </div>

      {/* Main Header */}
      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-300",
          isScrolled
            ? "glass shadow-card border-b border-gold/10"
            : "bg-ivory/95 dark:bg-navy/95 backdrop-blur-sm"
        )}
      >
        {/* Top Bar */}
        <div className="border-b border-navy/10 dark:border-ivory/10 hidden md:block">
          <div className="container mx-auto px-4 flex items-center justify-between py-2 text-xs text-muted">
            <div className="flex items-center gap-4">
              <Link href="/track-order" className="hover:text-gold transition-colors">Track Order</Link>
              <Link href="/blog" className="hover:text-gold transition-colors">Blog</Link>
              <Link href="/become-a-partner" className="hover:text-gold transition-colors">Become a Partner</Link>
            </div>
            <div className="flex items-center gap-4">
              <a href="tel:+8801700000000" className="flex items-center gap-1 hover:text-gold transition-colors">
                <Phone className="w-3 h-3" />
                01700-000000
              </a>
              <button
                onClick={() => setLanguage(language === "en" ? "bn" : "en")}
                className="flex items-center gap-1 hover:text-gold transition-colors"
              >
                <Globe className="w-3 h-3" />
                {language === "en" ? "বাংলা" : "English"}
              </button>
            </div>
          </div>
        </div>

        {/* Main Nav Row */}
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 lg:h-20 gap-4">
            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors"
              onClick={() => isMobileMenuOpen ? closeMobileMenu() : openMobileMenu()}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <div className="flex flex-col items-center">
                <span className="font-serif text-2xl lg:text-3xl font-bold tracking-[0.15em] text-navy dark:text-ivory">
                  LUXEN
                </span>
                <span className="text-[8px] tracking-[0.3em] text-gold font-medium uppercase hidden sm:block">
                  Premium Lifestyle
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
              {NAV_MENU.map((item) => (
                <div
                  key={item.label}
                  className="relative group"
                  onMouseEnter={() => item.children.length > 0 && setActiveMenu(item.label)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                      "hover:text-gold hover:bg-gold/5",
                      pathname === item.href ? "text-gold" : "text-navy dark:text-ivory"
                    )}
                  >
                    {item.label}
                    {item.badge && (
                      <span className={cn(
                        "text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1",
                        item.badge === "New" ? "badge-new" : "text-red-500"
                      )}>
                        {item.badge}
                      </span>
                    )}
                    {item.children.length > 0 && (
                      <ChevronDown className="w-3 h-3 transition-transform group-hover:rotate-180" />
                    )}
                  </Link>

                  {/* Dropdown */}
                  {item.children.length > 0 && activeMenu === item.label && (
                    <div className="mega-menu absolute top-full left-0 mt-1 bg-ivory dark:bg-navy border border-navy/10 dark:border-ivory/10 rounded-xl shadow-elevated min-w-[200px] py-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          className="block px-5 py-2.5 text-sm hover:text-gold hover:bg-gold/5 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Search */}
              <button
                onClick={isSearchOpen ? closeSearch : openSearch}
                className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Dark Mode */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors hidden sm:flex"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Wishlist */}
              <Link href="/wishlist" className="relative p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors hidden sm:flex">
                <Heart className="w-5 h-5" />
                {mounted && wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 flex items-center justify-center bg-gold text-navy text-[10px] font-bold rounded-full">
                    {wishlistCount > 9 ? "9+" : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Account */}
              <Link href="/account" className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors hidden sm:flex" aria-label="Account">
                <User className="w-5 h-5" />
              </Link>

              {/* Cart */}
              <button
                onClick={openCart}
                className="relative flex items-center gap-2 px-3 py-2 bg-navy dark:bg-gold rounded-xl hover:bg-navy-light dark:hover:bg-gold-light transition-colors"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5 text-ivory dark:text-navy" />
                {mounted && cartCount > 0 && (
                  <span className="text-sm font-semibold text-ivory dark:text-navy">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          {isSearchOpen && (
            <div className="animate-slideDown pb-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for watches, wallets, bags, perfumes..."
                  className="w-full h-12 pl-12 pr-4 bg-ivory-dark dark:bg-navy-light border border-navy/20 dark:border-ivory/20 rounded-xl focus:outline-none focus:border-gold text-sm transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") closeSearch();
                    if (e.key === "Enter" && searchQuery.trim()) {
                      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
                    }
                  }}
                />
                <button
                  onClick={closeSearch}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-navy dark:hover:text-ivory transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {searchQuery && (
                <div className="mt-2 glass rounded-xl p-3 shadow-elevated text-sm">
                  <p className="text-muted">Press Enter to search for "{searchQuery}"</p>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={closeMobileMenu} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-full bg-ivory dark:bg-navy shadow-elevated overflow-y-auto animate-slideInLeft">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
              <span className="font-serif text-2xl font-bold tracking-[0.15em]">LUXEN</span>
              <button onClick={closeMobileMenu} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1">
              {NAV_MENU.map((item) => (
                <div key={item.label}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-gold/10 hover:text-gold font-medium transition-colors"
                  >
                    <span>{item.label}</span>
                    {item.badge && <span className="badge-new">{item.badge}</span>}
                  </Link>
                  {item.children.length > 0 && (
                    <div className="ml-4 mt-1 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          className="block px-4 py-2 text-sm text-muted hover:text-gold transition-colors rounded-lg"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
            <div className="p-4 border-t border-navy/10 dark:border-ivory/10 space-y-3">
              <Link href="/account" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gold/10 hover:text-gold transition-colors">
                <User className="w-5 h-5" /> My Account
              </Link>
              <Link href="/wishlist" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gold/10 hover:text-gold transition-colors">
                <Heart className="w-5 h-5" /> Wishlist {mounted && wishlistCount > 0 && `(${wishlistCount})`}
              </Link>
              <button
                onClick={toggleDarkMode}
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gold/10 hover:text-gold transition-colors w-full text-left"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                {isDarkMode ? "Light Mode" : "Dark Mode"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
