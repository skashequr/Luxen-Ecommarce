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
    bg: "from-[#f6dd83] via-[#f7b3bc] to-[#a0d5e9]",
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
    bg: "from-[#faf8ea] via-blue to-[#a0d5e9]",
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
    bg: "from-[#f7b3bc] via-[#f6dd83] to-[#a0d5e9]",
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
    <section className="relative min-h-[720px] sm:min-h-[760px] lg:min-h-screen overflow-hidden bg-[#FAF8EA]">

  {/* =====================================================
      SINGLE RESPONSIVE BACKGROUND IMAGE
      ===================================================== */}
  <div className="absolute inset-0">

    <Image
      src="https://kazi-blubird.sfo2.cdn.digitaloceanspaces.com/deshi-commerce/media/770d1883-c65f-4790-b833-ffb207b1c2ac/CEZaPyPASG22P4Tzk4X0wNiCVJuUvq2iTSjY048p.jpg"
      alt="Hero"
      fill
      priority
      sizes="100vw"
      className="
        object-cover
        object-[65%_center]
        sm:object-[65%_center]
        lg:object-center
      "
    />

  </div>


  {/* =====================================================
      RESPONSIVE READABILITY OVERLAY
      ===================================================== */}

  {/* Desktop: text side gets strong cream gradient */}
  <div
    className="
      absolute inset-0
      bg-gradient-to-r
      from-[#FAF8EA]
      via-[#FAF8EA]/90
      via-[45%]
      to-transparent
      lg:block
    "
  />

  {/* Mobile: soft cream gradient from bottom */}
  <div
    className="
      absolute inset-0
      bg-gradient-to-t
      from-[#FAF8EA]
      via-[#FAF8EA]/85
      via-[55%]
      to-transparent
      lg:hidden
    "
  />


  {/* Soft blue tint */}
  <div className="absolute inset-0 bg-[#A0D5E5]/10 pointer-events-none" />


  {/* =====================================================
      DECORATIVE ELEMENTS
      ===================================================== */}
  <div className="absolute inset-0 pointer-events-none overflow-hidden">

    {/* Yellow glow */}
    <div
      className="
        absolute
        -top-32
        -left-32
        w-80
        h-80
        rounded-full
        bg-[#F6DD83]/20
        blur-3xl
      "
    />

    {/* Pink glow */}
    <div
      className="
        absolute
        -bottom-32
        -right-20
        w-96
        h-96
        rounded-full
        bg-[#F7B3BC]/20
        blur-3xl
      "
    />

    {/* Blue glow */}
    <div
      className="
        absolute
        top-1/2
        right-1/4
        w-72
        h-72
        rounded-full
        bg-[#A0D5E5]/15
        blur-3xl
      "
    />

    {/* Decorative circles */}
    <div
      className="
        absolute
        top-20
        right-8
        sm:right-16
        lg:right-24
        w-20
        h-20
        sm:w-28
        sm:h-28
        rounded-full
        border-2
        border-[#F6DD83]/30
      "
    />

    <div
      className="
        absolute
        bottom-20
        left-5
        sm:left-10
        w-16
        h-16
        sm:w-24
        sm:h-24
        rounded-full
        border-2
        border-[#F7B3BC]/30
      "
    />

  </div>


  {/* =====================================================
      CONTENT
      ===================================================== */}
  <div
    className="
      container
      mx-auto
      px-5
      sm:px-8
      lg:px-10
      relative
      z-10
      min-h-[720px]
      sm:min-h-[760px]
      lg:min-h-screen
      flex
      items-center
    "
  >

    <div className="w-full max-w-3xl pt-16 sm:pt-20 lg:pt-0">

      {/* =================================================
          ACCENT TAG
          ================================================= */}
      <div
        className="inline-flex items-center gap-3 mb-5 animate-fadeInUp"
        style={{ animationDelay: "0.1s" }}
      >

        <span className="block w-8 sm:w-12 h-[2px] rounded-full bg-[#F6DD83]" />

        <span
          className="
            text-[#A0D5E5]
            text-xs
            sm:text-sm
            font-bold
            tracking-[0.16em]
            uppercase
          "
        >
          {slide.accent}
        </span>

      </div>


      {/* =================================================
          SUBTITLE
          ================================================= */}
      <p
        className="
          text-[#A0D5E5]
          text-sm
          sm:text-base
          lg:text-lg
          font-semibold
          mb-3
          max-w-xl
          animate-fadeInUp
        "
        style={{ animationDelay: "0.2s" }}
      >
        {slide.subtitle}
      </p>


      {/* =================================================
          TITLE
          ================================================= */}
      <h1
        className="
          font-serif
          text-4xl
          sm:text-5xl
          md:text-6xl
          lg:text-7xl
          font-bold
          leading-[1.05]
          mb-5
          sm:mb-6
          max-w-3xl
          animate-fadeInUp
        "
        style={{ animationDelay: "0.3s" }}
      >

        {slide.title.split("\n").map((line, i) => (

          <span key={i} className="block">

            {i === 1 ? (

              <span
                className="
                  bg-gradient-to-r
                  from-[#F6DD83]
                  via-[#F7B3BC]
                  to-[#A0D5E5]
                  bg-clip-text
                  text-transparent
                "
              >
                {line}
              </span>

            ) : (

              <span className="text-[#A0D5E5]">
                {line}
              </span>

            )}

          </span>

        ))}

      </h1>


      {/* =================================================
          DESCRIPTION
          ================================================= */}
      <p
        className="
          text-[#A0D5E5]
          text-sm
          sm:text-base
          lg:text-lg
          font-medium
          max-w-xl
          mb-7
          sm:mb-8
          leading-relaxed
          animate-fadeInUp
        "
        style={{ animationDelay: "0.4s" }}
      >
        {slide.description}
      </p>


      {/* =================================================
          CTA BUTTONS
          ================================================= */}
      <div
        className="
          flex
          flex-col
          xs:flex-row
          sm:flex-row
          flex-wrap
          gap-3
          sm:gap-4
          animate-fadeInUp
        "
        style={{ animationDelay: "0.5s" }}
      >

        {/* PRIMARY CTA */}
        <Button
          href={slide.ctaHref}
          size="lg"
          rightIcon={<ArrowRight className="w-4 h-4" />}
          className="
            w-full
            xs:w-auto
            sm:w-auto
            bg-[#F6DD83]
            text-[#A0D5E5]
            border-2
            border-[#F6DD83]
            shadow-lg
            shadow-[#F6DD83]/20
            hover:bg-[#F7B3BC]
            hover:border-[#F7B3BC]
            hover:text-[#A0D5E5]
            hover:-translate-y-1
            transition-all
            duration-300
          "
        >
          {slide.cta}
        </Button>


        {/* SECONDARY CTA */}
        {/* <Button
          href={slide.secondCtaHref}
          size="lg"
          variant="outline"
          className="
            w-full
            xs:w-auto
            sm:w-auto
            border-2
            border-[#A0D5E5]
            bg-[#FAF8EA]/80
            backdrop-blur-sm
            text-[#000000]
            hover:bg-[#F7B3BC]
            hover:border-[#F7B3BC]
            hover:text-[#A0D5E5]
            transition-all
            duration-300
          "
        >
          {slide.secondCta}
        </Button> */}

      </div>


      {/* =================================================
          TRUST BADGES
          ================================================= */}
      <div
        className="
          flex
          flex-wrap
          gap-x-5
          sm:gap-x-6
          gap-y-3
          mt-8
          sm:mt-10
          animate-fadeInUp
        "
        style={{ animationDelay: "0.6s" }}
      >

        {[
          "100% Authentic",
          "Free Shipping ৳2000+",
          "7-Day Returns",
        ].map((badge, index) => (

          <div
            key={badge}
            className="flex items-center gap-2"
          >

            <div
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center shrink-0",

                index === 0 &&
                  "bg-[#F6DD83]/60",

                index === 1 &&
                  "bg-[#A0D5E5]/40",

                index === 2 &&
                  "bg-[#F7B3BC]/60"
              )}
            >

              <span className="text-[#A0D5E5] text-xs font-bold">
                ✓
              </span>

            </div>

            <span
              className="
                text-[#A0D5E5]
                text-[11px]
                sm:text-xs
                font-semibold
              "
            >
              {badge}
            </span>

          </div>

        ))}

      </div>

    </div>

  </div>


  {/* =====================================================
      SLIDER CONTROLS
      ===================================================== */}
  <div
    className="
      absolute
      bottom-5
      sm:bottom-7
      left-1/2
      -translate-x-1/2
      flex
      items-center
      gap-3
      z-20
    "
  >

    {/* Previous */}
    <button
      onClick={prev}
      aria-label="Previous slide"
      className="
        w-9
        h-9
        sm:w-10
        sm:h-10
        rounded-full
        border
        border-[#A0D5E5]/50
        bg-[#FAF8EA]/80
        backdrop-blur-sm
        flex
        items-center
        justify-center
        text-[#A0D5E5]
        hover:bg-[#F6DD83]
        hover:border-[#F6DD83]
        transition-all
        duration-300
      "
    >
      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
    </button>


    {/* Indicators */}
    <div className="flex items-center gap-2">

      {slides.map((_, i) => (

        <button
          key={i}
          onClick={() => goTo(i)}
          aria-label={`Go to slide ${i + 1}`}
          className={cn(
            "rounded-full transition-all duration-300",

            i === current
              ? "w-7 sm:w-8 h-2 bg-[#F6DD83]"
              : "w-2 h-2 bg-[#A0D5E5]/50 hover:bg-[#F7B3BC]"
          )}
        />

      ))}

    </div>


    {/* Next */}
    <button
      onClick={next}
      aria-label="Next slide"
      className="
        w-9
        h-9
        sm:w-10
        sm:h-10
        rounded-full
        border
        border-[#A0D5E5]/50
        bg-[#FAF8EA]/80
        backdrop-blur-sm
        flex
        items-center
        justify-center
        text-[#A0D5E5]
        hover:bg-[#F7B3BC]
        hover:border-[#F7B3BC]
        transition-all
        duration-300
      "
    >
      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
    </button>

  </div>


  {/* =====================================================
      SCROLL INDICATOR
      ===================================================== */}
  <div
    className="
      absolute
      bottom-8
      right-8
      hidden
      lg:flex
      flex-col
      items-center
      gap-2
      z-20
    "
  >

    <span
      className="
        text-[#A0D5E5]/70
        text-xs
        tracking-[0.2em]
        uppercase
        rotate-90
        mb-4
      "
    >
      Scroll
    </span>

    <div
      className="
        w-px
        h-16
        bg-gradient-to-b
        from-[#A0D5E5]/60
        to-transparent
      "
    />

  </div>

</section>

  );
}
