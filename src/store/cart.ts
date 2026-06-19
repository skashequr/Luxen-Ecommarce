"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Cart, CartItem, Product, ProductVariant } from "@/types";

/** Validated coupon details kept in the store so totals can be recomputed. */
export interface CouponState {
  code: string;
  type: string; // "percentage" | "fixed"
  value: number;
  maxDiscount?: number;
}

interface CartStore extends Cart {
  isOpen: boolean;
  coupon?: CouponState;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number, variant?: ProductVariant) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  applyCoupon: (coupon: CouponState) => void;
  removeCoupon: () => void;
  setGiftWrap: (enabled: boolean) => void;
  setOrderNotes: (notes: string) => void;
  clearCart: () => void;
  getItemCount: () => number;
}

const GIFT_WRAP_PRICE = 50;
const FREE_SHIPPING_THRESHOLD = 2000;
const SHIPPING_COST = 120;

function computeTotals(
  items: CartItem[],
  coupon?: CouponState,
  giftWrap?: boolean
): Pick<Cart, "subtotal" | "discount" | "shipping" | "total"> {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;

  if (coupon) {
    if (coupon.type === "percentage") {
      discount = Math.round(subtotal * (coupon.value / 100));
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = Math.min(coupon.value, subtotal);
    }
  }

  const giftWrapCost = giftWrap ? GIFT_WRAP_PRICE : 0;
  const shipping = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal - discount + shipping + giftWrapCost;

  return { subtotal, discount, shipping, total };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      subtotal: 0,
      discount: 0,
      shipping: 0,
      total: 0,
      isOpen: false,
      couponCode: undefined,
      coupon: undefined,
      giftWrap: false,
      orderNotes: "",

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product, quantity = 1, variant) => {
        const { items, coupon, giftWrap } = get();
        const existingIndex = items.findIndex(
          (i) => i.product.id === product.id && i.variant?.id === variant?.id
        );

        let newItems: CartItem[];
        if (existingIndex > -1) {
          newItems = items.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          const newItem: CartItem = {
            id: `${product.id}-${variant?.id ?? "default"}-${Date.now()}`,
            product,
            variant,
            quantity,
            price: variant?.price ?? product.price,
          };
          newItems = [...items, newItem];
        }

        set({ items: newItems, isOpen: true, ...computeTotals(newItems, coupon, giftWrap) });
      },

      removeItem: (itemId) => {
        const { items, coupon, giftWrap } = get();
        const newItems = items.filter((i) => i.id !== itemId);
        set({ items: newItems, ...computeTotals(newItems, coupon, giftWrap) });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity < 1) return;
        const { items, coupon, giftWrap } = get();
        const newItems = items.map((i) => (i.id === itemId ? { ...i, quantity } : i));
        set({ items: newItems, ...computeTotals(newItems, coupon, giftWrap) });
      },

      applyCoupon: (coupon) => {
        const { items, giftWrap } = get();
        set({
          coupon,
          couponCode: coupon.code,
          ...computeTotals(items, coupon, giftWrap),
        });
      },

      removeCoupon: () => {
        const { items, giftWrap } = get();
        set({ coupon: undefined, couponCode: undefined, ...computeTotals(items, undefined, giftWrap) });
      },

      setGiftWrap: (enabled) => {
        const { items, coupon } = get();
        set({ giftWrap: enabled, ...computeTotals(items, coupon, enabled) });
      },

      setOrderNotes: (notes) => set({ orderNotes: notes }),

      clearCart: () =>
        set({
          items: [],
          subtotal: 0,
          discount: 0,
          shipping: 0,
          total: 0,
          couponCode: undefined,
          coupon: undefined,
          giftWrap: false,
          orderNotes: "",
        }),

      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: "luxen-cart",
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        coupon: state.coupon,
        giftWrap: state.giftWrap,
        orderNotes: state.orderNotes,
      }),
    }
  )
);
