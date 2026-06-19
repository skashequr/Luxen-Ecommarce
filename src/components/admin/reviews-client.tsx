"use client";

import { useState } from "react";
import { Star, Check, X, Search, Eye } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { updateReviewStatus } from "@/server/actions/reviews";

type Status = "pending" | "approved" | "rejected";
export interface AdminReviewRow {
  id: string; productName: string; customerName: string; customerEmail: string;
  rating: number; comment: string; date: string; status: Status;
}
type Review = AdminReviewRow;

const STARS = [1, 2, 3, 4, 5];

const STATUS_STYLES: Record<Status, string> = {
  pending:  "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export function AdminReviewsClient({ initial }: { initial: AdminReviewRow[] }) {
  const [reviews, setReviews] = useState<Review[]>(initial);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [viewReview, setViewReview] = useState<Review | null>(null);

  const updateStatus = (id: string, status: Status) => {
    setReviews((p) => p.map((r) => r.id === id ? { ...r, status } : r));
    void updateReviewStatus(id, status);
  };

  const filtered = reviews.filter((r) => {
    const q = search.toLowerCase();
    const match = r.customerName.toLowerCase().includes(q) || r.productName.toLowerCase().includes(q);
    const stat = filter === "all" || r.status === filter;
    return match && stat;
  });

  const pending  = reviews.filter((r) => r.status === "pending").length;
  const approved = reviews.filter((r) => r.status === "approved").length;
  const avgRating = reviews.filter((r) => r.status === "approved").reduce((s, r) => s + r.rating, 0) / (approved || 1);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Reviews</h1>
          <p className="text-muted text-sm">
            {reviews.length} total · {pending > 0 && <span className="text-yellow-500 font-medium">{pending} pending approval</span>}
            {pending === 0 && "all reviewed"} · avg {avgRating.toFixed(1)}★
          </p>
        </div>
        {pending > 0 && (
          <span className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 font-bold text-sm px-3 py-1.5 rounded-xl">
            {pending} Need Review
          </span>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Reviews", value: reviews.length, color: "text-navy dark:text-ivory" },
          { label: "Pending Approval", value: pending, color: "text-yellow-600" },
          { label: "Avg Rating", value: `${avgRating.toFixed(1)} ★`, color: "text-gold" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-navy rounded-2xl shadow-card p-4 text-center">
            <p className={cn("text-2xl font-bold", stat.color)}>{stat.value}</p>
            <p className="text-xs text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-navy rounded-2xl p-4 shadow-card mb-4 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by customer or product..." className="w-full h-10 pl-10 pr-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold" />
        </div>
        {(["all", "pending", "approved", "rejected"] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={cn("px-4 h-10 rounded-xl text-sm font-medium capitalize transition-colors", filter === s ? "bg-navy text-ivory dark:bg-ivory dark:text-navy" : "bg-navy/5 dark:bg-ivory/5 text-muted hover:text-navy dark:hover:text-ivory")}>
            {s}
          </button>
        ))}
      </div>

      {/* Reviews list */}
      <div className="space-y-3">
        {filtered.map((review) => (
          <div key={review.id} className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-gold font-bold text-xs">{review.customerName[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{review.customerName}</p>
                    <p className="text-xs text-muted">{review.customerEmail}</p>
                  </div>
                  <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full capitalize ml-auto", STATUS_STYLES[review.status])}>
                    {review.status}
                  </span>
                </div>
                <p className="text-xs text-muted mb-1">
                  <span className="font-medium text-navy dark:text-ivory">{review.productName}</span> · {formatDate(review.date)}
                </p>
                <div className="flex gap-0.5 mb-2">
                  {STARS.map((s) => (
                    <Star key={s} className={cn("w-4 h-4", s <= review.rating ? "fill-gold text-gold" : "text-muted")} />
                  ))}
                </div>
                <p className="text-sm text-muted line-clamp-2">{review.comment}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => setViewReview(review)} className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors" title="View full review">
                  <Eye className="w-4 h-4" />
                </button>
                {review.status !== "approved" && (
                  <button onClick={() => updateStatus(review.id, "approved")} className="p-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors" title="Approve">
                    <Check className="w-4 h-4" />
                  </button>
                )}
                {review.status !== "rejected" && (
                  <button onClick={() => updateStatus(review.id, "rejected")} className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors" title="Reject">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {viewReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setViewReview(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Review Detail</h3>
              <button onClick={() => setViewReview(null)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div className="flex gap-0.5">{STARS.map((s) => <Star key={s} className={cn("w-5 h-5", s <= viewReview.rating ? "fill-gold text-gold" : "text-muted")} />)}</div>
              <p className="font-semibold">{viewReview.customerName} <span className="text-muted text-sm font-normal">({viewReview.customerEmail})</span></p>
              <p className="text-sm text-muted">Product: <span className="font-medium text-navy dark:text-ivory">{viewReview.productName}</span></p>
              <p className="text-sm text-muted">Date: {formatDate(viewReview.date)}</p>
              <div className="p-4 bg-navy/5 dark:bg-ivory/5 rounded-xl">
                <p className="text-sm">{viewReview.comment}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => { updateStatus(viewReview.id, "approved"); setViewReview(null); }} className="flex-1 h-10 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 text-sm flex items-center justify-center gap-2"><Check className="w-4 h-4" />Approve</button>
                <button onClick={() => { updateStatus(viewReview.id, "rejected"); setViewReview(null); }} className="flex-1 h-10 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 text-sm flex items-center justify-center gap-2"><X className="w-4 h-4" />Reject</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
