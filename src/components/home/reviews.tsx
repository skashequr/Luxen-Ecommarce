import { Star, Quote } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types";

export function Reviews({ reviews }: { reviews: Review[] }) {
  return (
    <section className="bg-[#FAF8EA] py-16 sm:py-20 lg:py-24">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8">

    {/* ================= HEADER ================= */}
    <div className="text-center mb-10 sm:mb-12">

      {/* Accent */}
      <div className="inline-flex items-center gap-3 mb-4">
        <div className="h-[2px] w-10 sm:w-12 bg-[#F6DD83]" />

        <span className="text-[#A0D5E5] text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase">
          Customer Reviews
        </span>

        <div className="h-[2px] w-10 sm:w-12 bg-[#F6DD83]" />
      </div>

      {/* Heading */}
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#A0D5E5] tracking-tight">
        What Our Customers Say
      </h2>

      {/* Rating */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-5">

        <div className="flex items-center">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              className="w-5 h-5 fill-[#F6DD83] text-[#F6DD83]"
            />
          ))}
        </div>

        <span className="font-bold text-lg text-[#A0D5E5]">
          4.8
        </span>

        <span className="text-sm text-[#A0D5E5]/65">
          from 1,200+ reviews
        </span>

      </div>
    </div>


    {/* ================= REVIEW GRID ================= */}
    <div className="
      grid
      grid-cols-1
      sm:grid-cols-2
      lg:grid-cols-4
      gap-4
      lg:gap-5
    ">

      {reviews.map((review) => (
        <div
          key={review.id}
          className="
            group
            p-5
            sm:p-6
            rounded-xl
            bg-[#FAF8EA]
            border
            border-[#A0D5E5]/20
            hover:border-[#F7B3BC]
            hover:-translate-y-1
            transition-all
            duration-300
          "
        >

          {/* Quote */}
          <Quote
            className="
              w-7
              h-7
              text-[#F6DD83]
              mb-4
            "
          />


          {/* Stars */}
          <div className="flex gap-0.5 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`
                  w-4 h-4
                  ${
                    i < review.rating
                      ? "fill-[#F6DD83] text-[#F6DD83]"
                      : "text-[#A0D5E5]/25"
                  }
                `}
              />
            ))}
          </div>


          {/* Review Title */}
          {review.title && (
            <h4 className="
              text-sm
              font-semibold
              text-[#A0D5E5]
              mb-2
            ">
              {review.title}
            </h4>
          )}


          {/* Review Body */}
          <p className="
            text-sm
            text-[#A0D5E5]/70
            leading-6
            line-clamp-3
            mb-5
          ">
            {review.body}
          </p>


          {/* User */}
          <div className="
            flex
            items-center
            gap-3
            pt-4
            border-t
            border-[#A0D5E5]/15
          ">

            {/* Avatar */}
            <div className="
              w-9
              h-9
              rounded-full
              bg-[#F6DD83]/40
              flex
              items-center
              justify-center
              flex-shrink-0
            ">
              <span className="
                text-[#A0D5E5]
                text-sm
                font-bold
              ">
                {review.user.name.charAt(0).toUpperCase()}
              </span>
            </div>


            {/* User Info */}
            <div className="min-w-0">

              <p className="
                text-sm
                font-semibold
                text-[#A0D5E5]
                truncate
              ">
                {review.user.name}
              </p>

              <div className="flex items-center gap-2">

                <p className="
                  text-xs
                  text-[#A0D5E5]/55
                ">
                  {formatDate(review.createdAt)}
                </p>

                {review.isVerified && (
                  <span className="
                    text-[10px]
                    font-semibold
                    text-[#F7B3BC]
                  ">
                    ✓ Verified
                  </span>
                )}

              </div>
            </div>

          </div>

        </div>
      ))}

    </div>

  </div>
</section>
  );
}
