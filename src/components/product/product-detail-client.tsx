"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart, ShoppingBag, Star, Share2, ChevronRight,
  Minus, Plus, CheckCircle, Truck, RotateCcw, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./product-card";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { toast } from "@/components/ui/toaster";
import { formatPrice, calculateDiscount, cn } from "@/lib/utils";
import { submitReview } from "@/server/actions/reviews";
import type { Product, ProductVariant, Review } from "@/types";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  reviews: Review[];
}

export function ProductDetailClient({ product, related, reviews }: ProductDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "reviews">("description");

  // Review submission form state
  const [rwName, setRwName] = useState("");
  const [rwRating, setRwRating] = useState(5);
  const [rwTitle, setRwTitle] = useState("");
  const [rwBody, setRwBody] = useState("");
  const [rwSubmitting, setRwSubmitting] = useState(false);

  const { addItem } = useCartStore();
  const { toggleItem, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);
  const discount = product.comparePrice
    ? calculateDiscount(product.comparePrice, product.price)
    : 0;

  const currentPrice = selectedVariant?.price ?? product.price;
  const currentStock = selectedVariant?.stock ?? product.stock;

  const handleAddToCart = () => {
    addItem(product, quantity, selectedVariant);
    toast.success(`${product.name} added to your bag!`);
  };

  const handleBuyNow = () => {
    addItem(product, quantity, selectedVariant);
    window.location.href = "/checkout";
  };

  const productReviews = reviews;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setRwSubmitting(true);
    const res = await submitReview({
      productId: product.id,
      productName: product.name,
      userName: rwName,
      rating: rwRating,
      title: rwTitle,
      body: rwBody,
    });
    setRwSubmitting(false);
    if (res.ok) {
      toast.success("Thanks! Your review is awaiting approval.");
      setRwName("");
      setRwTitle("");
      setRwBody("");
      setRwRating(5);
    } else {
      toast.error(res.error ?? "Could not submit review.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted mb-8">
        <Link href="/" className="hover:text-gold transition-colors">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/category/${product.category.slug}`} className="hover:text-gold transition-colors">
          {product.category.name}
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-navy dark:text-ivory line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-10 mb-16">
        {/* Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-ivory-dark dark:bg-navy-light product-zoom-container">
            {product.images[selectedImage] ? (
              <Image
                src={product.images[selectedImage].url}
                alt={product.images[selectedImage].alt}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-8xl opacity-20">🛍️</span>
              </div>
            )}
            {discount > 0 && (
              <div className="absolute top-4 left-4">
                <span className="badge-sale text-sm px-3 py-1">-{discount}%</span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(i)}
                  className={cn(
                    "relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all",
                    i === selectedImage ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"
                  )}
                >
                  <Image src={img.url} alt={img.alt} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {/* Badges */}
          <div className="flex gap-2 mb-3">
            {product.isNew && <span className="badge-new">New</span>}
            {product.isBestSeller && <span className="badge-bestseller">Best Seller</span>}
            {currentStock < 10 && currentStock > 0 && (
              <span className="text-xs font-semibold text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-full">
                Only {currentStock} left!
              </span>
            )}
          </div>

          <p className="text-muted text-sm mb-1">{product.category.name}</p>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold mb-3">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn("w-4 h-4", i < Math.floor(product.rating) ? "fill-gold text-gold" : "text-muted")}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-sm text-muted">({product.reviewCount} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-gold">{formatPrice(currentPrice)}</span>
            {product.comparePrice && (
              <>
                <span className="text-muted line-through text-lg">{formatPrice(product.comparePrice)}</span>
                <span className="badge-sale px-3 py-1">Save {discount}%</span>
              </>
            )}
          </div>

          {/* Variants - Color */}
          {product.variants?.some((v) => v.colorHex) && (
            <div className="mb-5">
              <p className="text-sm font-semibold mb-3">
                Color: <span className="font-normal text-muted">{selectedVariant?.color}</span>
              </p>
              <div className="flex gap-3 flex-wrap">
                {product.variants?.filter((v) => v.colorHex).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={cn(
                      "w-10 h-10 rounded-full border-2 transition-all",
                      selectedVariant?.id === v.id ? "border-gold ring-2 ring-gold/30 scale-110" : "border-navy/20 dark:border-ivory/20 hover:scale-105"
                    )}
                    style={{ backgroundColor: v.colorHex }}
                    title={v.color}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Variants - Size */}
          {product.variants?.some((v) => v.size) && (
            <div className="mb-5">
              <p className="text-sm font-semibold mb-3">Size</p>
              <div className="flex gap-2 flex-wrap">
                {product.variants?.filter((v) => v.size).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={cn(
                      "px-4 h-10 text-sm border rounded-xl transition-all font-medium",
                      selectedVariant?.id === v.id
                        ? "bg-gold text-navy border-gold"
                        : "border-navy/20 dark:border-ivory/20 hover:border-gold"
                    )}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Stock */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-navy/20 dark:border-ivory/20 rounded-xl overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-11 h-11 flex items-center justify-center hover:bg-navy/5 dark:hover:bg-ivory/5 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                className="w-11 h-11 flex items-center justify-center hover:bg-navy/5 dark:hover:bg-ivory/5 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={cn("w-2 h-2 rounded-full", currentStock > 0 ? "bg-green-500" : "bg-red-500")} />
              <span className="text-sm text-muted">
                {currentStock > 0 ? `${currentStock} in stock` : "Out of stock"}
              </span>
            </div>
          </div>

          {/* SKU */}
          <p className="text-xs text-muted mb-6">SKU: {selectedVariant?.sku ?? product.sku}</p>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-6">
            <Button
              variant="gold"
              size="lg"
              className="flex-1"
              leftIcon={<ShoppingBag className="w-5 h-5" />}
              onClick={handleAddToCart}
              disabled={currentStock === 0}
            >
              Add to Bag
            </Button>
            <button
              onClick={() => {
                toggleItem(product);
                toast.info(wishlisted ? "Removed from wishlist" : "Added to wishlist");
              }}
              className={cn(
                "w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all",
                wishlisted
                  ? "border-red-400 bg-red-50 dark:bg-red-900/20 text-red-500"
                  : "border-navy/20 dark:border-ivory/20 hover:border-red-400 hover:text-red-500"
              )}
            >
              <Heart className={cn("w-5 h-5", wishlisted && "fill-red-500")} />
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Product link copied!");
              }}
              className="w-12 h-12 rounded-xl border-2 border-navy/20 dark:border-ivory/20 flex items-center justify-center hover:border-gold transition-all"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          <Button
            variant="navy"
            size="lg"
            fullWidth
            onClick={handleBuyNow}
            disabled={currentStock === 0}
          >
            Buy Now
          </Button>

          {/* Highlights */}
          {product.highlights && (
            <div className="mt-6 space-y-2">
              {product.highlights.map((h) => (
                <div key={h} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-gold flex-shrink-0" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}

          {/* Shipping info */}
          <div className="mt-6 p-4 bg-ivory-dark dark:bg-navy-light rounded-xl space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Truck className="w-5 h-5 text-gold" />
              <div>
                <p className="font-medium">Fast Delivery</p>
                <p className="text-muted text-xs">Dhaka: 1-2 days · Outside: 3-5 days</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <RotateCcw className="w-5 h-5 text-gold" />
              <div>
                <p className="font-medium">7-Day Returns</p>
                <p className="text-muted text-xs">Free pickup from your doorstep</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="w-5 h-5 text-gold" />
              <div>
                <p className="font-medium">100% Genuine</p>
                <p className="text-muted text-xs">Authenticity guaranteed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-16">
        <div className="flex gap-4 border-b border-navy/10 dark:border-ivory/10 mb-6">
          {(["description", "specs", "reviews"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "pb-3 text-sm font-semibold capitalize transition-all border-b-2 -mb-px",
                activeTab === tab
                  ? "border-gold text-gold"
                  : "border-transparent text-muted hover:text-navy dark:hover:text-ivory"
              )}
            >
              {tab === "reviews" ? `Reviews (${productReviews.length || product.reviewCount})` : tab}
            </button>
          ))}
        </div>

        {activeTab === "description" && (
          <div className="max-w-2xl">
            <p className="text-muted leading-relaxed">{product.description}</p>
          </div>
        )}

        {activeTab === "specs" && product.specifications && (
          <div className="max-w-lg">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(product.specifications).map(([key, value]) => (
                  <tr key={key} className="border-b border-navy/5 dark:border-ivory/5">
                    <td className="py-3 pr-4 font-medium text-muted w-40">{key}</td>
                    <td className="py-3">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-4 max-w-2xl">
            {productReviews.length > 0 ? (
              productReviews.map((review) => (
                <div key={review.id} className="p-5 rounded-2xl border border-navy/10 dark:border-ivory/10">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center">
                        <span className="text-gold font-bold text-sm">{review.user.name[0]}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{review.user.name}</p>
                        {review.isVerified && (
                          <p className="text-xs text-green-600 dark:text-green-400">✓ Verified Purchase</p>
                        )}
                      </div>
                    </div>
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn("w-3.5 h-3.5", i < review.rating ? "fill-gold text-gold" : "text-muted")} />
                      ))}
                    </div>
                  </div>
                  {review.title && <h4 className="font-semibold text-sm mb-1">{review.title}</h4>}
                  <p className="text-sm text-muted leading-relaxed">{review.body}</p>
                </div>
              ))
            ) : (
              <p className="text-muted text-sm">No reviews yet. Be the first to review this product.</p>
            )}

            {/* Write a review */}
            <form
              onSubmit={handleSubmitReview}
              className="mt-8 p-5 rounded-2xl border border-navy/10 dark:border-ivory/10 space-y-4"
            >
              <h4 className="font-serif text-lg font-bold">Write a Review</h4>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRwRating(n)}
                    aria-label={`${n} star`}
                  >
                    <Star
                      className={cn(
                        "w-6 h-6",
                        n <= rwRating ? "fill-gold text-gold" : "text-muted"
                      )}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={rwName}
                onChange={(e) => setRwName(e.target.value)}
                placeholder="Your name"
                className="w-full h-11 px-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent focus:outline-none focus:border-gold text-sm"
              />
              <input
                type="text"
                value={rwTitle}
                onChange={(e) => setRwTitle(e.target.value)}
                placeholder="Review title (optional)"
                className="w-full h-11 px-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent focus:outline-none focus:border-gold text-sm"
              />
              <textarea
                required
                value={rwBody}
                onChange={(e) => setRwBody(e.target.value)}
                placeholder="Share your thoughts about this product…"
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent focus:outline-none focus:border-gold text-sm resize-none"
              />
              <Button variant="gold" type="submit" disabled={rwSubmitting}>
                {rwSubmitting ? "Submitting…" : "Submit Review"}
              </Button>
            </form>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
