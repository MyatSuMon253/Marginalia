"use client";

import { useState, useEffect } from "react";
import { useAdminApi } from "@/lib/admin/use-admin-api";
import Link from "next/link";

export default function AdminDashboard() {
  const api = useAdminApi();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getBooks("limit=1"),
      api.getReviews("status=PENDING"),
      api.getPayments("status=PENDING"),
    ])
      .then(([books, reviews, payments]) => {
        setStats({
          books: (books as any).total || 0,
          pendingReviews: (reviews as any).total || 0,
          pendingPayments: (payments as any).total || 0,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-ink-faint italic py-12 text-center">Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl text-ink">Dashboard</h1>
        <p className="text-sm text-ink-faint mt-1">Manage your library</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Link
          href="/admin/books"
          className="border border-line rounded-sm p-5 space-y-2 hover:bg-paper-raised transition-colors"
        >
          <span className="text-2xl">📚</span>
          <p className="font-display text-lg text-ink">{stats?.books ?? "—"}</p>
          <p className="text-xs text-ink-faint">Total Books</p>
        </Link>

        <Link
          href="/admin/reviews"
          className="border border-line rounded-sm p-5 space-y-2 hover:bg-paper-raised transition-colors"
        >
          <span className="text-2xl">⭐</span>
          <p className="font-display text-lg text-ink">{stats?.pendingReviews ?? "—"}</p>
          <p className="text-xs text-ink-faint">Pending Reviews</p>
        </Link>

        <Link
          href="/admin/payments"
          className="border border-line rounded-sm p-5 space-y-2 hover:bg-paper-raised transition-colors"
        >
          <span className="text-2xl">💳</span>
          <p className="font-display text-lg text-ink">{stats?.pendingPayments ?? "—"}</p>
          <p className="text-xs text-ink-faint">Pending Payments</p>
        </Link>
      </div>
    </div>
  );
}
