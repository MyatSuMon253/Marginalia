"use client";

import { useState, useEffect } from "react";
import { useAdminApi } from "@/lib/admin/use-admin-api";
import { Pagination } from "../_components/Pagination";
import { StatusBadge } from "../_components/StatusBadge";

export default function AdminPaymentsPage() {
  const api = useAdminApi();
  const [payments, setPayments] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);
  const [rejectNote, setRejectNote] = useState("");

  const loadPayments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (filter) params.set("status", filter);
      const res: any = await api.getPayments(params.toString());
      setPayments(res.data);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [page, filter]);

  const handleApprove = async (id: string) => {
    try {
      await api.approvePayment(id);
      loadPayments();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to approve");
    }
  };

  const handleReject = async (id: string) => {
    const note = prompt("Reason for rejection (optional):");
    try {
      await api.rejectPayment(id, note || undefined);
      loadPayments();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to reject");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-ink">Payments</h1>
        <p className="text-sm text-ink-faint mt-1">Review payment screenshots</p>
      </div>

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
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-ink-faint italic py-8 text-center">Loading...</p>
      ) : payments.length === 0 ? (
        <p className="text-ink-faint italic py-8 text-center">No payments found</p>
      ) : (
        <div className="space-y-4">
          {payments.map((payment: any) => (
            <div key={payment.id} className="border border-line rounded-sm p-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg text-ink">${payment.amount.toFixed(2)}</span>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="text-xs text-ink-faint">
                    {payment.user?.name} ({payment.user?.email})
                  </p>
                  <p className="text-xs text-ink-faint">
                    {new Date(payment.createdAt).toLocaleString()}
                    {payment.reviewedAt && ` · Reviewed ${new Date(payment.reviewedAt).toLocaleString()}`}
                  </p>
                  {payment.pointsAwarded > 0 && (
                    <p className="text-xs text-gold">+{payment.pointsAwarded} points awarded</p>
                  )}
                </div>

                {payment.status === "PENDING" && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleApprove(payment.id)}
                      className="px-4 py-1.5 bg-green-600 text-white rounded-sm text-xs hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(payment.id)}
                      className="px-4 py-1.5 border border-accent text-accent rounded-sm text-xs hover:bg-accent/5 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-paper-sunken rounded-sm p-3">
                <p className="text-xs text-ink-faint mb-1">Screenshot:</p>
                <code className="text-xs text-ink-soft break-all">{payment.screenshotUrl}</code>
              </div>

              {payment.adminNote && (
                <div className="bg-paper-sunken rounded-sm p-3">
                  <p className="text-xs text-ink-faint mb-1">Admin Note:</p>
                  <p className="text-xs text-ink-soft">{payment.adminNote}</p>
                </div>
              )}
            </div>
          ))}

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
