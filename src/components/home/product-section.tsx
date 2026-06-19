import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import type { Product } from "@/types";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  accent?: string;
  products: Product[];
  viewAllHref?: string;
  viewAllLabel?: string;
  dark?: boolean;
}

export function ProductSection({
  title,
  subtitle,
  accent,
  products,
  viewAllHref,
  viewAllLabel = "View All",
  dark = false,
}: ProductSectionProps) {
  return (
    <section className={`py-16 lg:py-24 ${dark ? "bg-navy-light/20 dark:bg-navy" : ""}`}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            {accent && (
              <div className="inline-flex items-center gap-3 mb-3">
                <div className="h-px w-10 bg-gold" />
                <span className="text-gold text-xs font-semibold tracking-[0.2em] uppercase">{accent}</span>
              </div>
            )}
            <h2 className="font-serif text-2xl lg:text-3xl font-bold">{title}</h2>
            {subtitle && <p className="text-muted text-sm mt-1">{subtitle}</p>}
          </div>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="flex-shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:text-gold-dark border-b border-gold/40 hover:border-gold pb-0.5 transition-colors"
            >
              {viewAllLabel} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 4) * 0.08} className="h-full">
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
