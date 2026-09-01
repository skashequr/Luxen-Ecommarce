"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Zap, ShoppingBag, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { toast } from "@/components/ui/toaster";
import type { FlashSaleProduct } from "@/types";

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) return setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      setTimeLeft({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-14 h-14 bg-ivory/15 rounded-xl flex items-center justify-center countdown-digit">
        <span className="font-bold text-2xl text-ivory font-mono tabular-nums">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="text-ivory/60 text-xs mt-1 uppercase tracking-wider">{label}</span>
    </div>
  );
}

export function FlashSale({ products }: { products: FlashSaleProduct[] }) {
  const { addItem } = useCartStore();
  const saleEndsAt = products[0]?.saleEndsAt ?? "";
  const { hours, minutes, seconds } = useCountdown(saleEndsAt);

  if (products.length === 0) return null;

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-[#f6dd83] via-[#f7b3bc] to-[#a0d5e9]">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-gold fill-gold" />
              <span className="text-gold text-sm font-bold tracking-[0.2em] uppercase">Flash Sale</span>
            </div>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-ivory">
              Today's Best Deals
            </h2>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-3">
            <span className="text-ivory/60 text-sm mr-2">Ends in:</span>
            <CountdownUnit value={hours} label="Hrs" />
            <span className="text-gold font-bold text-2xl mb-4">:</span>
            <CountdownUnit value={minutes} label="Min" />
            <span className="text-gold font-bold text-2xl mb-4">:</span>
            <CountdownUnit value={seconds} label="Sec" />
          </div>
        </div>

        {/* Products */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => {
            const sold = Math.round((product.soldCount / product.flashStock) * 100);
            const discount = Math.round(((product.price - product.flashPrice) / product.price) * 100);

            return (
              <div
                key={product.id}
                className="bg-navy-light/50 border border-ivory/10 rounded-2xl overflow-hidden hover:border-gold/40 transition-all duration-300 group"
              >
                <Link href={`/product/${product.slug}`}>
                  {/* Image */}
                  <div className="relative aspect-square bg-navy/30 product-zoom-container">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0].url}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-6xl opacity-20">⌚</span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="badge-sale text-base px-3 py-1">-{discount}%</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <p className="text-ivory/50 text-xs mb-1 uppercase tracking-wider">{product.category.name}</p>
                    <h3 className="text-ivory font-medium text-sm line-clamp-2 mb-3 group-hover:text-gold transition-colors">
                      {product.name}
                    </h3>

                    {/* Price */}
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-gold font-bold text-xl">{formatPrice(product.flashPrice)}</span>
                      <span className="text-ivory/40 text-sm line-through">{formatPrice(product.price)}</span>
                    </div>

                    {/* Stock bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-ivory/60">Sold: {product.soldCount}</span>
                        <span className="text-ivory/60">Available: {product.flashStock - product.soldCount}</span>
                      </div>
                      <div className="h-1.5 bg-ivory/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-gold to-gold-light rounded-full transition-all duration-500"
                          style={{ width: `${sold}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Add to Cart */}
                <div className="px-4 pb-4">
                  <button
                    onClick={() => {
                      addItem({ ...product, price: product.flashPrice });
                      toast.success("Added to cart at flash sale price!");
                    }}
                    className="w-full h-10 bg-gold hover:bg-gold-light text-navy font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Bag
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link
            href="/flash-sale"
            className="inline-flex items-center gap-2 px-8 py-3 border border-gold/40 text-gold hover:bg-gold hover:text-navy rounded-xl font-medium transition-all duration-200"
          >
            View All Flash Deals <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
