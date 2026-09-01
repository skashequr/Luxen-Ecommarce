import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import type { Category } from "@/types";

// Curated editorial imagery per category (used when a category has no real image).
const CATEGORY_IMAGES: Record<string, string> = {
  watches: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80",
  wallets: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
  "mens-apparel": "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80",
  "womens-apparel": "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
  cosmetics: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
  perfumes: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
  bags: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
  sunglasses: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
  "lifestyle-accessories": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  "gift-items": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
};
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80";

function imageFor(cat: Category): string {
  if (cat.image && /^https?:\/\//.test(cat.image)) return cat.image;
  return CATEGORY_IMAGES[cat.slug] ?? DEFAULT_IMAGE;
}

export function CategoriesGrid({ categories }: { categories: Category[] }) {
  return (
    <div>
      
      <section className="py-16 lg:py-24 container mx-auto px-4">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="h-px w-12 bg-gold" />
          <span className="text-gold text-sm font-medium tracking-[0.2em] uppercase">Browse By Category</span>
          <div className="h-px w-12 bg-gold" />
        </div>
        <h2 className="font-serif text-3xl lg:text-4xl font-bold">Shop Our Collections</h2>
        <p className="text-muted text-sm mt-3 max-w-md mx-auto">
          Explore our curated collections, each handpicked for the discerning taste.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
        {categories.map((cat, i) => (
          <Reveal key={cat.id} delay={(i % 5) * 0.07}>
            <Link
              href={`/category/${cat.slug}`}
              className="group relative block aspect-[4/5] rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-shadow duration-300"
            >
              {/* Product image */}
              <Image
                src={imageFor(cat)}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
              />

              {/* Base dark gradient for legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/35 to-transparent" />
              {/* Gold wash on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-gold/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              {/* Inset border, turns gold on hover */}
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-ivory/10 group-hover:ring-gold/50 transition-colors duration-300" />

              {/* Content */}
              <div className="absolute inset-x-0 bottom-0 p-4">
                <span className="inline-block text-gold text-[10px] font-semibold tracking-[0.25em] uppercase mb-1.5 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  Collection
                </span>
                <h3 className="font-serif text-ivory font-bold text-lg leading-tight drop-shadow-sm">
                  {cat.name}
                </h3>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-ivory/60 text-xs">{cat.productCount ?? 0} items</span>
                  <span className="flex items-center gap-1 text-gold text-xs font-semibold opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                    Shop <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>

    </div>
  );
}
