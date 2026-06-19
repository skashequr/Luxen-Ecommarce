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

export function ProductCard({ product, className }: ProductCardProps) {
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
    toast.info(wishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <div
      className={cn(
        "group relative rounded-2xl overflow-hidden bg-ivory-dark dark:bg-navy-light card-hover",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.slug}`}>
        {/* Image */}
        <div className="product-zoom-container relative aspect-[4/5] overflow-hidden bg-navy/5 dark:bg-ivory/5">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl opacity-30">{getProductEmoji(product.category.slug)}</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.isNew && <span className="badge-new">New</span>}
            {product.isBestSeller && <span className="badge-bestseller">Best Seller</span>}
            {discount > 0 && <span className="badge-sale">-{discount}%</span>}
          </div>

          {/* Actions overlay */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 flex gap-2 p-3 transition-all duration-300",
              isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <button
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 h-10 bg-navy text-ivory rounded-xl text-xs font-semibold hover:bg-gold hover:text-navy transition-all duration-200"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Bag
            </button>
            <button
              onClick={(e) => { e.preventDefault(); router.push(`/product/${product.slug}`); }}
              className="w-10 h-10 flex items-center justify-center bg-ivory dark:bg-navy rounded-xl hover:bg-gold hover:text-navy transition-all duration-200"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-xs text-muted mb-1 font-medium uppercase tracking-wide">
            {product.category.name}
          </p>
          <h3 className="font-medium text-sm line-clamp-2 mb-2 group-hover:text-gold transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-3 h-3",
                    i < Math.floor(product.rating)
                      ? "fill-gold text-gold"
                      : "fill-none text-muted"
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-muted">({product.reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-gold font-bold text-base">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-muted text-xs line-through">{formatPrice(product.comparePrice)}</span>
            )}
          </div>

          {/* Color variants preview */}
          {product.variants && product.variants.some((v) => v.colorHex) && (
            <div className="flex gap-1.5 mt-3">
              {product.variants
                .filter((v) => v.colorHex)
                .slice(0, 5)
                .map((v) => (
                  <div
                    key={v.id}
                    className="w-4 h-4 rounded-full border border-navy/20 dark:border-ivory/20"
                    style={{ backgroundColor: v.colorHex }}
                    title={v.color}
                  />
                ))}
              {(product.variants?.filter((v) => v.colorHex).length ?? 0) > 5 && (
                <span className="text-xs text-muted self-center">+{(product.variants?.filter((v) => v.colorHex).length ?? 0) - 5}</span>
              )}
            </div>
          )}
        </div>
      </Link>

      {/* Wishlist button */}
      <button
        onClick={handleWishlist}
        className={cn(
          "absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 z-10",
          wishlisted
            ? "bg-red-50 dark:bg-red-900/30 text-red-500 shadow-sm"
            : "bg-ivory/80 dark:bg-navy/80 text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30",
          !isHovered && !wishlisted && "opacity-0 group-hover:opacity-100"
        )}
      >
        <Heart className={cn("w-4 h-4", wishlisted && "fill-red-500")} />
      </button>
    </div>
  );
}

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
