"use client";

import { useState, useEffect } from "react";
import { useAdminApi } from "@/lib/admin/use-admin-api";
import { Pagination } from "../_components/Pagination";
import { StatusBadge } from "../_components/StatusBadge";

export default function AdminBookRequestsPage() {
  const api = useAdminApi();
  const [requests, setRequests] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (filter) params.set("isFulfilled", filter === "fulfilled" ? "true" : "false");
      const res: any = await api.getBookRequests(params.toString());
      setRequests(res.data);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [page, filter]);

  const handleFulfill = async (id: string) => {
    if (!confirm("Mark this request as fulfilled?")) return;
    try {
      await api.fulfillBookRequest(id);
      loadRequests();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to fulfill");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-ink">Book Requests</h1>
        <p className="text-sm text-ink-faint mt-1">Member requests for new books</p>
      </div>

      <div className="flex gap-2">
        {[
          { label: "All", value: "" },
          { label: "Pending", value: "pending" },
          { label: "Fulfilled", value: "fulfilled" },
        ].map(({ label, value }) => (
          <button
            key={value}
            onClick={() => { setFilter(value); setPage(1); }}
            className={`px-4 py-2 text-sm rounded-sm transition-colors ${
              filter === value
                ? "bg-accent text-paper-raised"
                : "border border-line text-ink-soft hover:bg-paper-raised"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-ink-faint italic py-8 text-center">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-ink-faint italic py-8 text-center">No requests yet</p>
      ) : (
        <div className="space-y-4">
          {requests.map((req: any) => (
            <div key={req.id} className="border border-line rounded-sm p-5 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-ink">{req.title}</h3>
                    <StatusBadge status={req.isFulfilled ? "FULFILLED" : "PENDING"} />
                  </div>
                  {req.author && <p className="text-xs text-ink-soft">by {req.author}</p>}
                  <p className="text-xs text-ink-faint">Requested by {req.user?.name}</p>
                  {req.isAudiobook && <span className="text-xs text-gold">🎧 Audiobook request</span>}
                  {req.note && <p className="text-sm text-ink-soft mt-2 italic">"{req.note}"</p>}
                </div>

                {!req.isFulfilled && (
                  <button
                    onClick={() => handleFulfill(req.id)}
                    className="px-4 py-1.5 bg-green-600 text-white rounded-sm text-xs hover:bg-green-700 transition-colors flex-shrink-0"
                  >
                    Mark Fulfilled
                  </button>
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
