import { Star, Quote } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types";

export function Reviews({ reviews }: { reviews: Review[] }) {
  return (
    <section className="py-16 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="h-px w-12 bg-gold" />
            <span className="text-gold text-sm font-medium tracking-[0.2em] uppercase">Customer Reviews</span>
            <div className="h-px w-12 bg-gold" />
          </div>
          <h2 className="font-serif text-3xl lg:text-4xl font-bold">What Our Customers Say</h2>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 fill-gold text-gold" />
              ))}
            </div>
            <span className="font-bold text-lg">4.8</span>
            <span className="text-muted">from 1,200+ reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="p-6 rounded-2xl bg-ivory-dark dark:bg-navy-light border border-navy/5 dark:border-ivory/5 hover:border-gold/20 transition-all duration-300 card-hover"
            >
              {/* Quote icon */}
              <Quote className="w-8 h-8 text-gold/30 mb-4" />

              {/* Stars */}
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < review.rating ? "fill-gold text-gold" : "text-muted"}`}
                  />
                ))}
              </div>

              {/* Review text */}
              {review.title && (
                <h4 className="font-semibold text-sm mb-2">{review.title}</h4>
              )}
              <p className="text-sm text-muted leading-relaxed line-clamp-3 mb-4">{review.body}</p>

              {/* User info */}
              <div className="flex items-center gap-3 pt-4 border-t border-navy/10 dark:border-ivory/10">
                <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-gold text-sm font-bold">
                    {review.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">{review.user.name}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                    {review.isVerified && (
                      <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ Verified</span>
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
