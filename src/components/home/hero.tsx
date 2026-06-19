"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const slides = [
  {
    id: 1,
    subtitle: "New Collection 2026",
    title: "Elevate Your\nStyle Story",
    description: "Discover Bangladesh's most premium collection of watches, bags, and lifestyle accessories. Crafted for the discerning.",
    cta: "Shop New Arrivals",
    ctaHref: "/new-arrivals",
    secondCta: "Explore Collection",
    secondCtaHref: "/category/watches",
    bg: "from-navy via-navy-light to-[#1a2e50]",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1920&q=80",
    accent: "Watches & Timepieces",
  },
  {
    id: 2,
    subtitle: "Signature Fragrances",
    title: "Wear Your\nStory",
    description: "A curated selection of luxury perfumes that define your presence. Notes of oud, sandalwood, and amber for the modern personality.",
    cta: "Shop Perfumes",
    ctaHref: "/category/perfumes",
    secondCta: "Gift Sets",
    secondCtaHref: "/category/gift-items",
    bg: "from-[#1a1a2e] via-navy to-[#16213e]",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1920&q=80",
    accent: "Luxury Fragrances",
  },
  {
    id: 3,
    subtitle: "Premium Leather Goods",
    title: "Crafted for\nExcellence",
    description: "From boardroom to weekend getaways — our premium leather bags and wallets are designed to last a lifetime and beyond.",
    cta: "Shop Leather",
    ctaHref: "/category/bags",
    secondCta: "Men's Collection",
    secondCtaHref: "/category/wallets",
    bg: "from-[#1C1008] via-[#2D1A0A] to-navy",
    image: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=1920&q=80",
    accent: "Bags & Wallets",
  },
];

export function Hero() {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const goTo = (index: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent(index);
    setTimeout(() => setIsAnimating(false), 600);
  };

  const prev = () => goTo((current - 1 + slides.length) % slides.length);
  const next = () => goTo((current + 1) % slides.length);

  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  });

  const slide = slides[current];

  return (
    <section className={`relative min-h-[90vh] lg:min-h-screen flex items-center bg-gradient-to-br ${slide.bg} overflow-hidden transition-all duration-700`}>
      {/* Background image */}
      {slides.map((s, i) => (
        <Image
          key={s.id}
          src={s.image}
          alt={s.accent}
          fill
          priority={i === 0}
          sizes="100vw"
          className={cn(
            "object-cover transition-opacity duration-700",
            i === current ? "opacity-100" : "opacity-0"
          )}
        />
      ))}
      {/* Dark gradient overlay for text legibility */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.bg} opacity-80`} />
      <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/50 to-transparent" />

      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full border border-gold" />
        <div className="absolute bottom-10 left-10 w-64 h-64 rounded-full border border-gold" />
        <div className="absolute top-1/2 right-1/3 w-32 h-32 rounded-full bg-gold/20 blur-3xl" />
      </div>

      {/* Gold shimmer overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/5 to-transparent opacity-50" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl">
          {/* Accent tag */}
          <div className="inline-flex items-center gap-2 mb-6 animate-fadeInUp" style={{ animationDelay: "0.1s" }}>
            <div className="h-px w-12 bg-gold" />
            <span className="text-gold text-sm font-medium tracking-[0.2em] uppercase">
              {slide.accent}
            </span>
          </div>

          {/* Subtitle */}
          <p className="text-ivory/70 text-base lg:text-lg mb-3 animate-fadeInUp" style={{ animationDelay: "0.2s" }}>
            {slide.subtitle}
          </p>

          {/* Title */}
          <h1
            className="font-serif text-4xl sm:text-5xl lg:text-7xl font-bold text-ivory leading-tight mb-6 animate-fadeInUp"
            style={{ animationDelay: "0.3s" }}
          >
            {slide.title.split("\n").map((line, i) => (
              <span key={i} className="block">
                {i === 1 ? (
                  <span className="text-gold-gradient">{line}</span>
                ) : line}
              </span>
            ))}
          </h1>

          {/* Description */}
          <p
            className="text-ivory/70 text-base lg:text-lg max-w-xl mb-8 leading-relaxed animate-fadeInUp"
            style={{ animationDelay: "0.4s" }}
          >
            {slide.description}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 animate-fadeInUp" style={{ animationDelay: "0.5s" }}>
            <Button href={slide.ctaHref} variant="gold" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              {slide.cta}
            </Button>
            <Button
              href={slide.secondCtaHref}
              variant="outline"
              size="lg"
              className="border-ivory/40 text-ivory hover:bg-ivory/10 hover:border-ivory"
            >
              {slide.secondCta}
            </Button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-6 mt-12 animate-fadeInUp" style={{ animationDelay: "0.6s" }}>
            {["100% Authentic", "Free Shipping ৳2000+", "7-Day Returns"].map((badge) => (
              <div key={badge} className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center">
                  <span className="text-gold text-xs">✓</span>
                </div>
                <span className="text-ivory/60 text-xs font-medium">{badge}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slide Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
        <button
          onClick={prev}
          className="w-10 h-10 rounded-full border border-ivory/20 hover:border-gold flex items-center justify-center text-ivory hover:text-gold transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={cn(
                "rounded-full transition-all duration-300",
                i === current ? "w-8 h-2 bg-gold" : "w-2 h-2 bg-ivory/40 hover:bg-ivory/60"
              )}
            />
          ))}
        </div>
        <button
          onClick={next}
          className="w-10 h-10 rounded-full border border-ivory/20 hover:border-gold flex items-center justify-center text-ivory hover:text-gold transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 right-8 hidden lg:flex flex-col items-center gap-2">
        <span className="text-ivory/40 text-xs tracking-[0.2em] uppercase rotate-90 mb-4">Scroll</span>
        <div className="w-px h-16 bg-gradient-to-b from-ivory/40 to-transparent" />
      </div>
    </section>
  );
}
