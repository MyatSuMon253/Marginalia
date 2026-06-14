"use client";

import { useState, useEffect } from "react";
import { useAdminApi } from "@/lib/admin/use-admin-api";
import { Pagination } from "../_components/Pagination";
import { StatusBadge } from "../_components/StatusBadge";

export default function AdminReviewsPage() {
  const api = useAdminApi();
  const [reviews, setReviews] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (filter) params.set("status", filter);
      const res: any = await api.getReviews(params.toString());
      setReviews(res.data);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [page, filter]);

  const handleApprove = async (id: string) => {
    try {
      await api.approveReview(id);
      loadReviews();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to approve");
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm("Reject this review?")) return;
    try {
      await api.rejectReview(id);
      loadReviews();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to reject");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-ink">Reviews</h1>
        <p className="text-sm text-ink-faint mt-1">Approve or reject member reviews</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {["PENDING", "APPROVED", "REJECTED"].map((s) => (
          <button
            key={s}
            onClick={() => { setFilter(s); setPage(1); }}
            className={`px-4 py-2 text-sm rounded-sm transition-colors ${
              filter === s
                ? "bg-accent text-paper-raised"
                : "border border-line text-ink-soft hover:bg-paper-raised"
            }`}
          >
            {s === "PENDING" ? "Pending" : s === "APPROVED" ? "Approved" : "Rejected"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-ink-faint italic py-8 text-center">Loading...</p>
      ) : reviews.length === 0 ? (
        <p className="text-ink-faint italic py-8 text-center">No reviews found</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review: any) => (
            <div key={review.id} className="border border-line rounded-sm p-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-ink">{review.title || "Untitled"}</h3>
                    <StatusBadge status={review.status} />
                  </div>
                  <p className="text-xs text-ink-faint">
                    {review.user?.name} — {review.book?.title} by {review.book?.author}
                  </p>
                  <p className="text-gold text-sm">
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </p>
                </div>

                {review.status === "PENDING" && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleApprove(review.id)}
                      className="px-4 py-1.5 bg-green-600 text-white rounded-sm text-xs hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(review.id)}
                      className="px-4 py-1.5 border border-accent text-accent rounded-sm text-xs hover:bg-accent/5 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-ink-soft leading-relaxed">{review.content}</p>
            </div>
          ))}

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
