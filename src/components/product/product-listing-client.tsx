"use client";

import { useState, useMemo } from "react";
import { SlidersHorizontal, LayoutGrid, List, ChevronDown, X } from "lucide-react";
import { ProductCard } from "./product-card";
import type { Product, Category, FilterState } from "@/types";
import { cn, formatPrice } from "@/lib/utils";

interface ProductListingClientProps {
  initialProducts: Product[];
  category?: Category;
}

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Most Popular", value: "popular" },
  { label: "Best Selling", value: "best-selling" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const;

const PRICE_RANGES = [
  { label: "Under ৳2,000", min: 0, max: 2000 },
  { label: "৳2,000 – ৳5,000", min: 2000, max: 5000 },
  { label: "৳5,000 – ৳10,000", min: 5000, max: 10000 },
  { label: "৳10,000 – ৳20,000", min: 10000, max: 20000 },
  { label: "Over ৳20,000", min: 20000, max: Infinity },
];

export function ProductListingClient({ initialProducts, category }: ProductListingClientProps) {
  const [filters, setFilters] = useState<FilterState>({ sortBy: "newest" });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceRange, setPriceRange] = useState<{ min?: number; max?: number }>({});

  const filtered = useMemo(() => {
    let result = [...initialProducts];

    if (filters.inStock) result = result.filter((p) => p.stock > 0);
    if (filters.rating) result = result.filter((p) => p.rating >= filters.rating!);
    if (priceRange.min !== undefined) result = result.filter((p) => p.price >= priceRange.min!);
    if (priceRange.max !== undefined) result = result.filter((p) => p.price <= priceRange.max!);
    if (filters.color?.length) {
      result = result.filter((p) =>
        p.variants?.some((v) => v.color && filters.color!.includes(v.color))
      );
    }
    if (filters.size?.length) {
      result = result.filter((p) =>
        p.variants?.some((v) => v.size && filters.size!.includes(v.size))
      );
    }

    switch (filters.sortBy) {
      case "price-asc": result.sort((a, b) => a.price - b.price); break;
      case "price-desc": result.sort((a, b) => b.price - a.price); break;
      case "best-selling": result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      case "popular": result.sort((a, b) => b.rating - a.rating); break;
      case "newest": result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); break;
    }

    return result;
  }, [initialProducts, filters, priceRange]);

  const allColors = [...new Set(initialProducts.flatMap((p) => p.variants?.filter((v) => v.color).map((v) => v.color!) ?? []))];
  const allSizes = [...new Set(initialProducts.flatMap((p) => p.variants?.filter((v) => v.size).map((v) => v.size!) ?? []))];

  const toggleArrayFilter = <K extends keyof FilterState>(
    key: K,
    value: string
  ) => {
    setFilters((prev) => {
      const current = (prev[key] as string[] | undefined) ?? [];
      const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [key]: updated.length ? updated : undefined };
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center gap-2 px-4 py-2.5 border border-navy/20 dark:border-ivory/20 rounded-xl hover:border-gold transition-colors text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {Object.values(filters).some((v) => v !== undefined && v !== "newest") && (
              <span className="badge-new">Active</span>
            )}
          </button>
          <span className="text-muted text-sm">{filtered.length} products</span>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode */}
          <div className="hidden sm:flex border border-navy/20 dark:border-ivory/20 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode("grid")}
              className={cn("p-2.5 transition-colors", viewMode === "grid" ? "bg-navy text-ivory dark:bg-gold dark:text-navy" : "hover:bg-navy/5")}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn("p-2.5 transition-colors", viewMode === "list" ? "bg-navy text-ivory dark:bg-gold dark:text-navy" : "hover:bg-navy/5")}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sortBy ?? "newest"}
              onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as FilterState["sortBy"] }))}
              className="appearance-none pl-4 pr-8 py-2.5 border border-navy/20 dark:border-ivory/20 rounded-xl text-sm focus:outline-none focus:border-gold bg-transparent cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-muted" />
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Filters Sidebar */}
        {isFilterOpen && (
          <div className="w-64 flex-shrink-0">
            <div className="sticky top-24 bg-ivory dark:bg-navy border border-navy/10 dark:border-ivory/10 rounded-2xl p-5 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Filters</h3>
                <button
                  onClick={() => {
                    setFilters({ sortBy: "newest" });
                    setPriceRange({});
                  }}
                  className="text-xs text-gold hover:text-gold-dark transition-colors"
                >
                  Clear All
                </button>
              </div>

              {/* In Stock */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStock ?? false}
                    onChange={(e) => setFilters((prev) => ({ ...prev, inStock: e.target.checked || undefined }))}
                    className="w-4 h-4 accent-gold"
                  />
                  <span className="text-sm font-medium">In Stock Only</span>
                </label>
              </div>

              {/* Price Range */}
              <div>
                <h4 className="text-sm font-semibold mb-3">Price Range</h4>
                <div className="space-y-2">
                  {PRICE_RANGES.map((range) => {
                    const active = priceRange.min === range.min && priceRange.max === (range.max === Infinity ? undefined : range.max);
                    return (
                      <label key={range.label} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="price"
                          checked={active}
                          onChange={() => setPriceRange({ min: range.min, max: range.max === Infinity ? undefined : range.max })}
                          className="w-4 h-4 accent-gold"
                        />
                        <span className="text-sm">{range.label}</span>
                      </label>
                    );
                  })}
                  {priceRange.min !== undefined && (
                    <button onClick={() => setPriceRange({})} className="text-xs text-red-500 flex items-center gap-1">
                      <X className="w-3 h-3" /> Clear price
                    </button>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div>
                <h4 className="text-sm font-semibold mb-3">Minimum Rating</h4>
                <div className="space-y-2">
                  {[4, 3, 2].map((r) => (
                    <label key={r} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        checked={filters.rating === r}
                        onChange={() => setFilters((prev) => ({ ...prev, rating: r }))}
                        className="w-4 h-4 accent-gold"
                      />
                      <span className="text-sm">{"⭐".repeat(r)} & above</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Colors */}
              {allColors.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-3">Color</h4>
                  <div className="flex flex-wrap gap-2">
                    {allColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => toggleArrayFilter("color", color)}
                        className={cn(
                          "px-2.5 py-1 text-xs border rounded-lg transition-colors",
                          filters.color?.includes(color)
                            ? "bg-gold text-navy border-gold"
                            : "border-navy/20 dark:border-ivory/20 hover:border-gold"
                        )}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {allSizes.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-3">Size</h4>
                  <div className="flex flex-wrap gap-2">
                    {allSizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => toggleArrayFilter("size", size)}
                        className={cn(
                          "w-10 h-10 text-xs border rounded-lg transition-colors",
                          filters.size?.includes(size)
                            ? "bg-gold text-navy border-gold"
                            : "border-navy/20 dark:border-ivory/20 hover:border-gold"
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <h3 className="font-semibold text-lg mb-2">No products found</h3>
              <p className="text-muted text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            <div
              className={cn(
                viewMode === "grid"
                  ? "grid grid-cols-2 sm:grid-cols-3 gap-4 lg:gap-6"
                  : "flex flex-col gap-4"
              )}
            >
              {filtered.map((product) => (
                viewMode === "grid" ? (
                  <ProductCard key={product.id} product={product} />
                ) : (
                  <div key={product.id} className="flex gap-4 p-4 rounded-2xl bg-ivory-dark dark:bg-navy-light border border-navy/5 dark:border-ivory/5">
                    <div className="w-32 h-40 rounded-xl overflow-hidden flex-shrink-0 bg-navy/5 relative">
                      <span className="absolute inset-0 flex items-center justify-center text-4xl">🛍️</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted mb-1">{product.category.name}</p>
                      <h3 className="font-semibold mb-2">{product.name}</h3>
                      <p className="text-sm text-muted line-clamp-2 mb-3">{product.description}</p>
                      <span className="text-gold font-bold">{formatPrice(product.price)}</span>
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
