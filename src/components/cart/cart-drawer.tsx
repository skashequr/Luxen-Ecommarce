"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus, Trash2, ShoppingBag, Tag, Gift } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { validateCoupon } from "@/server/actions/coupons";

export function CartDrawer() {
  const {
    isOpen, closeCart, items, removeItem, updateQuantity,
    subtotal, discount, shipping, total, couponCode,
    applyCoupon, removeCoupon, giftWrap, setGiftWrap, orderNotes, setOrderNotes
  } = useCartStore();
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-navy/50 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="absolute right-0 top-0 h-full w-full max-w-md bg-ivory dark:bg-navy shadow-elevated flex flex-col"
        style={{ animation: "slideInLeft 0.3s ease-out" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-gold" />
            <h2 className="font-serif text-lg font-bold">Shopping Bag</h2>
            {items.length > 0 && (
              <span className="badge-new">{items.length} items</span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-16 h-16 text-navy/20 dark:text-ivory/20 mb-4" />
            <h3 className="font-serif text-xl font-bold mb-2">Your bag is empty</h3>
            <p className="text-muted text-sm mb-6">Discover our premium collection and add your favorite items.</p>
            <Button href="/new-arrivals" variant="gold" onClick={closeCart}>
              Start Shopping
            </Button>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 p-4 bg-ivory-dark dark:bg-navy-light rounded-xl">
                  <div className="relative w-20 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-navy/10 dark:bg-ivory/10">
                    {item.product.images[0] && (
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.product.slug}`}
                      onClick={closeCart}
                      className="font-medium text-sm line-clamp-2 hover:text-gold transition-colors"
                    >
                      {item.product.name}
                    </Link>
                    {item.variant && (
                      <div className="flex items-center gap-2 mt-1">
                        {item.variant.color && (
                          <span className="text-xs text-muted">{item.variant.color}</span>
                        )}
                        {item.variant.size && (
                          <span className="text-xs text-muted">Size: {item.variant.size}</span>
                        )}
                      </div>
                    )}
                    <p className="text-gold font-bold text-sm mt-1">{formatPrice(item.price)}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-navy/20 dark:border-ivory/20 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 h-8 flex items-center justify-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          removeItem(item.id);
                          toast.info("Item removed from cart");
                        }}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon */}
              <div className="p-4 border border-navy/10 dark:border-ivory/10 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-gold" />
                  <span className="text-sm font-medium">Coupon Code</span>
                </div>
                {couponCode ? (
                  <div className="flex items-center gap-2">
                    <span className="flex-1 text-sm text-green-600 dark:text-green-400 font-medium bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
                      ✓ {couponCode} applied
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-red-500 hover:text-red-700 transition-colors px-2"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form
                    className="flex gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem("coupon") as HTMLInputElement;
                      const code = input.value.trim();
                      if (!code) return;
                      const res = await validateCoupon(code);
                      if (res.ok) {
                        applyCoupon({
                          code: code.toUpperCase(),
                          type: res.type ?? "percentage",
                          value: res.value ?? 0,
                          maxDiscount: res.maxDiscount,
                        });
                        toast.success("Coupon applied successfully!");
                        input.value = "";
                      } else {
                        toast.error(res.error ?? "Invalid coupon code.");
                      }
                    }}
                  >
                    <input
                      name="coupon"
                      type="text"
                      placeholder="Enter coupon code"
                      className="flex-1 h-9 px-3 text-sm bg-ivory dark:bg-navy border border-navy/20 dark:border-ivory/20 rounded-lg focus:outline-none focus:border-gold transition-colors"
                    />
                    <button
                      type="submit"
                      className="px-3 h-9 text-xs font-semibold bg-navy dark:bg-gold text-ivory dark:text-navy rounded-lg hover:opacity-90 transition-opacity"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>

              {/* Gift Wrap */}
              <label className="flex items-center gap-3 p-4 border border-navy/10 dark:border-ivory/10 rounded-xl cursor-pointer hover:border-gold/30 transition-colors">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="w-4 h-4 accent-gold"
                />
                <Gift className="w-4 h-4 text-gold" />
                <div className="flex-1">
                  <span className="text-sm font-medium">Premium Gift Wrapping</span>
                  <p className="text-xs text-muted">+৳50 — Includes a personalized message card</p>
                </div>
              </label>

              {/* Order Notes */}
              <textarea
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Order notes (optional)..."
                rows={2}
                className="w-full px-3 py-2 text-sm bg-ivory-dark dark:bg-navy-light border border-navy/10 dark:border-ivory/10 rounded-xl focus:outline-none focus:border-gold transition-colors resize-none"
              />
            </div>

            {/* Summary & Checkout */}
            <div className="p-5 border-t border-navy/10 dark:border-ivory/10 space-y-3 bg-ivory dark:bg-navy">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  <span className={shipping === 0 ? "text-green-600 dark:text-green-400 font-medium" : ""}>
                    {shipping === 0 ? "FREE" : formatPrice(shipping)}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-muted">Add {formatPrice(2000 - subtotal + discount)} more for free shipping</p>
                )}
                <div className="flex justify-between font-bold text-base border-t border-navy/10 dark:border-ivory/10 pt-2">
                  <span>Total</span>
                  <span className="text-gold">{formatPrice(total)}</span>
                </div>
              </div>
              <Button
                variant="gold"
                size="lg"
                fullWidth
                onClick={() => {
                  closeCart();
                  window.location.href = "/checkout";
                }}
              >
                Proceed to Checkout
              </Button>
              <Button variant="outline" size="sm" fullWidth onClick={closeCart}>
                Continue Shopping
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
