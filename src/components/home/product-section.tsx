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
}: ProductSectionProps) {
  return (
    <section className="bg-[#FAF8EA] py-16 sm:py-20 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">

          <div>
            {/* Accent */}
            {accent && (
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-[2px] bg-[#F6DD83]" />

                <span className="text-[#A0D5E5] text-xs font-semibold tracking-[0.18em] uppercase">
                  {accent}
                </span>
              </div>
            )}

            {/* Title */}
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#A0D5E5] tracking-tight">
              {title}
            </h2>

            {/* Subtitle */}
            {subtitle && (
              <p className="text-[#A0D5E5]/70 text-sm sm:text-base mt-2 max-w-xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* View All */}
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="
                group
                inline-flex
                items-center
                gap-2
                self-start
                sm:self-auto
                text-sm
                font-semibold
                text-[#A0D5E5]
                transition-colors
                duration-300
                hover:text-[#F7B3BC]
              "
            >
              <span className="relative">
                {viewAllLabel}

                <span
                  className="
                    absolute
                    left-0
                    -bottom-1
                    w-full
                    h-[2px]
                    bg-[#F6DD83]
                    origin-left
                    scale-x-100
                    transition-transform
                    duration-300
                    group-hover:bg-[#F7B3BC]
                  "
                />
              </span>

              <ArrowRight
                className="
                  w-4
                  h-4
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                "
              />
            </Link>
          )}

        </div>


        {/* Product Grid */}
        <div className="
          grid
          grid-cols-2
          sm:grid-cols-3
          lg:grid-cols-4
          gap-x-4
          sm:gap-x-5
          lg:gap-x-6
          gap-y-8
          sm:gap-y-10
          lg:gap-y-12
        ">
          {products.map((product, i) => (
            <Reveal
              key={product.id}
              delay={(i % 4) * 0.05}
              className="h-full"
            >
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  );
}