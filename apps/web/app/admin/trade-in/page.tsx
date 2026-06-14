"use client";

import { useState, useEffect } from "react";
import { useAdminApi } from "@/lib/admin/use-admin-api";
import { Pagination } from "../_components/Pagination";
import { StatusBadge } from "../_components/StatusBadge";

export default function AdminTradeInPage() {
  const api = useAdminApi();
  const [trades, setTrades] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);

  const loadTrades = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (filter) params.set("status", filter);
      const res: any = await api.getTradeIns(params.toString());
      setTrades(res.data);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrades();
  }, [page, filter]);

  const handleReview = async (id: string, status: "ACCEPTED" | "REJECTED") => {
    const price = status === "ACCEPTED"
      ? parseFloat(prompt("Trade-in value ($):", "5.00") || "0")
      : 0;
    if (status === "ACCEPTED" && price <= 0) {
      alert("Please enter a valid trade-in value");
      return;
    }
    try {
      await api.reviewTradeIn(id, { tradeValue: price, status });
      loadTrades();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to review");
    }
  };

  const conditionLabels: Record<string, string> = {
    LIKE_NEW: "Like New",
    GOOD: "Good",
    FAIR: "Fair",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-ink">Trade-In Requests</h1>
        <p className="text-sm text-ink-faint mt-1">Evaluate member trade-in offers</p>
      </div>

      <div className="flex gap-2">
        {["PENDING", "ACCEPTED", "REJECTED"].map((s) => (
          <button
            key={s}
            onClick={() => { setFilter(s); setPage(1); }}
            className={`px-4 py-2 text-sm rounded-sm transition-colors ${
              filter === s
                ? "bg-accent text-paper-raised"
                : "border border-line text-ink-soft hover:bg-paper-raised"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-ink-faint italic py-8 text-center">Loading...</p>
      ) : trades.length === 0 ? (
        <p className="text-ink-faint italic py-8 text-center">No trade-in requests</p>
      ) : (
        <div className="space-y-4">
          {trades.map((trade: any) => (
            <div key={trade.id} className="border border-line rounded-sm p-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-ink">{trade.book?.title}</h3>
                    <StatusBadge status={trade.status} />
                  </div>
                  <p className="text-xs text-ink-soft">by {trade.book?.author}</p>
                  <p className="text-xs text-ink-faint">
                    {trade.user?.name} · Condition: {conditionLabels[trade.condition] || trade.condition}
                  </p>
                  {trade.tradeValue && (
                    <p className="text-sm text-gold">Trade value: ${trade.tradeValue.toFixed(2)}</p>
                  )}
                </div>

                {trade.status === "PENDING" && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleReview(trade.id, "ACCEPTED")}
                      className="px-4 py-1.5 bg-green-600 text-white rounded-sm text-xs hover:bg-green-700 transition-colors"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleReview(trade.id, "REJECTED")}
                      className="px-4 py-1.5 border border-accent text-accent rounded-sm text-xs hover:bg-accent/5 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
