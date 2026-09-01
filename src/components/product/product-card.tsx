"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Star, Eye } from "lucide-react";
import { useState } from "react";
import { cn, formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { toast } from "@/components/ui/toaster";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({
  product,
  className,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const router = useRouter();

  const { addItem } = useCartStore();
  const { toggleItem, isWishlisted } = useWishlistStore();

  const wishlisted = isWishlisted(product.id);

  const discount = product.comparePrice
    ? calculateDiscount(product.comparePrice, product.price)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();

    addItem(product, 1);

    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();

    toggleItem(product);

    toast.info(
      wishlisted
        ? "Removed from wishlist"
        : "Added to wishlist"
    );
  };

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl",
        "bg-[#FAF8EA]",
        "border border-[#A0D5E5]/30",
        "transition-all duration-300",
        "hover:border-[#A0D5E5]/70",
        "hover:-translate-y-1",
        "hover:shadow-[0_12px_35px_rgba(160,213,229,0.18)]",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.slug}`}>
        {/* ================= IMAGE ================= */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#A0D5E5]/10">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-transform duration-700 ease-out",
                isHovered && "scale-105"
              )}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl opacity-30">
                {getProductEmoji(product.category.slug)}
              </span>
            </div>
          )}

          {/* ================= IMAGE OVERLAY ================= */}
          <div
            className={cn(
              "absolute inset-0",
              "bg-gradient-to-t from-[#2f3a3d]/25 via-transparent to-transparent",
              "transition-opacity duration-300",
              isHovered ? "opacity-100" : "opacity-0"
            )}
          />

          {/* ================= BADGES ================= */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.isNew && (
              <span className="inline-flex items-center rounded-full bg-[#A0D5E5] text-[#2f3a3d] px-3 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm">
                New
              </span>
            )}

            {product.isBestSeller && (
              <span className="inline-flex items-center rounded-full bg-[#F6DD83] text-[#2f3a3d] px-3 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm">
                Best Seller
              </span>
            )}

            {discount > 0 && (
              <span className="inline-flex items-center rounded-full bg-[#F7B3BC] text-[#2f3a3d] px-3 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm">
                -{discount}%
              </span>
            )}
          </div>

          {/* ================= QUICK ACTIONS ================= */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 z-10",
              "flex gap-2 p-3",
              "transition-all duration-300",
              isHovered
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            )}
          >
            {/* Add to Bag */}
            <button
              type="button"
              onClick={handleAddToCart}
              className={cn(
                "flex-1 h-10 rounded-xl",
                "flex items-center justify-center gap-2",
                "bg-[#F6DD83] text-[#2f3a3d]",
                "text-xs font-bold",
                "shadow-lg",
                "hover:bg-[#F7B3BC]",
                "transition-all duration-200"
              )}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Bag
            </button>

            {/* View Product */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/product/${product.slug}`);
              }}
              className={cn(
                "w-10 h-10 rounded-xl",
                "flex items-center justify-center",
                "bg-[#FAF8EA] text-[#2f3a3d]",
                "border border-[#A0D5E5]/40",
                "hover:bg-[#A0D5E5]",
                "transition-all duration-200"
              )}
              aria-label="View product"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ================= PRODUCT CONTENT ================= */}
        <div className="p-4">
          {/* Category */}
          <p className="text-[10px] text-[#A0D5E5] mb-1.5 font-bold uppercase tracking-[0.12em]">
            {product.category.name}
          </p>

          {/* Product Name */}
          <h3
            className={cn(
              "font-medium text-sm leading-snug",
              "line-clamp-2 mb-2",
              "text-[#2f3a3d]",
              "transition-colors duration-200",
              isHovered && "text-[#A0D5E5]"
            )}
          >
            {product.name}
          </h3>

          {/* ================= RATING ================= */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-3 h-3",
                    i < Math.floor(product.rating)
                      ? "fill-[#F6DD83] text-[#F6DD83]"
                      : "fill-none text-[#A0D5E5]/50"
                  )}
                />
              ))}
            </div>

            <span className="text-[11px] text-[#6f7779]">
              ({product.reviewCount})
            </span>
          </div>

          {/* ================= PRICE ================= */}
          <div className="flex items-center gap-2">
            <span className="text-[#2f3a3d] font-bold text-base">
              {formatPrice(product.price)}
            </span>

            {product.comparePrice && (
              <span className="text-[#6f7779] text-xs line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>

          {/* ================= COLOR VARIANTS ================= */}
          {product.variants &&
            product.variants.some(
              (v) => v.colorHex
            ) && (
              <div className="flex items-center gap-1.5 mt-3">
                {product.variants
                  .filter((v) => v.colorHex)
                  .slice(0, 5)
                  .map((v) => (
                    <div
                      key={v.id}
                      className={cn(
                        "w-4 h-4 rounded-full",
                        "border border-[#A0D5E5]/50",
                        "ring-1 ring-[#FAF8EA]"
                      )}
                      style={{
                        backgroundColor: v.colorHex,
                      }}
                      title={v.color}
                    />
                  ))}

                {(product.variants?.filter(
                  (v) => v.colorHex
                ).length ?? 0) > 5 && (
                  <span className="text-[10px] text-[#6f7779] ml-1">
                    +
                    {(product.variants?.filter(
                      (v) => v.colorHex
                    ).length ?? 0) - 5}
                  </span>
                )}
              </div>
            )}
        </div>
      </Link>

      {/* ================= WISHLIST ================= */}
      <button
        type="button"
        onClick={handleWishlist}
        aria-label={
          wishlisted
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
        className={cn(
          "absolute top-3 right-3 z-20",
          "w-9 h-9 rounded-full",
          "flex items-center justify-center",
          "border transition-all duration-200",

          wishlisted
            ? "bg-[#F7B3BC] border-[#F7B3BC] text-[#2f3a3d]"
            : "bg-[#FAF8EA]/90 border-[#A0D5E5]/30 text-[#6f7779]",

          !isHovered &&
            !wishlisted &&
            "opacity-0 group-hover:opacity-100",

          "hover:bg-[#F7B3BC]",
          "hover:border-[#F7B3BC]",
          "hover:text-[#2f3a3d]"
        )}
      >
        <Heart
          className={cn(
            "w-4 h-4",
            wishlisted && "fill-current"
          )}
        />
      </button>
    </div>
  );
}

/* ================= FALLBACK EMOJI ================= */

function getProductEmoji(slug: string): string {
  const map: Record<string, string> = {
    watches: "⌚",
    wallets: "👛",
    "mens-apparel": "👔",
    "womens-apparel": "👗",
    cosmetics: "💄",
    perfumes: "🌸",
    bags: "👜",
    sunglasses: "🕶️",
    "lifestyle-accessories": "✨",
    "gift-items": "🎁",
  };

  return map[slug] ?? "🛍️";
}