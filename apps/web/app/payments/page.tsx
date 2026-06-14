"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { RulesOrnament } from "@/app/components/RulesOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface PaymentRecord {
  id: string;
  amount: number;
  screenshotUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  pointsAwarded: number;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export default function PaymentsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [amount, setAmount] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Load user's payment history
  useEffect(() => {
    if (status !== "authenticated") return;
    const loadPayments = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/payments/my`, {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });
        const data = await res.json();
        setPayments(data.data || []);
      } catch (err) {
        console.error("Failed to load payments:", err);
      } finally {
        setLoadingPayments(false);
      }
    };
    loadPayments();
  }, [status, session?.accessToken]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const uploadScreenshot = async (): Promise<string | null> => {
    if (!selectedFile) return null;

    const formData = new FormData();
    formData.append("file", selectedFile);

    const res = await fetch(`${API_URL}/api/v1/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
      },
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Upload failed");
    }

    const data = await res.json();
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setMessage({ type: "error", text: "Please enter a valid amount." });
      return;
    }
    if (!selectedFile) {
      setMessage({ type: "error", text: "Please select a screenshot to upload." });
      return;
    }

    setUploading(true);
    try {
      // Step 1: Upload the image
      const screenshotUrl = await uploadScreenshot();
      if (!screenshotUrl) throw new Error("Failed to upload screenshot");

      // Step 2: Create the payment record
      const res = await fetch(`${API_URL}/api/v1/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ amount: numAmount, screenshotUrl }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Payment submission failed");
      }

      setMessage({ type: "success", text: "Payment submitted for review!" });
      setAmount("");
      setSelectedFile(null);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Refresh payment list
      const paymentsRes = await fetch(`${API_URL}/api/v1/payments/my`, {
        headers: { Authorization: `Bearer ${session?.accessToken}` },
      });
      const paymentsData = await paymentsRes.json();
      setPayments(paymentsData.data || []);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Something went wrong",
      });
    } finally {
      setUploading(false);
    }
  };

  const statusColor = (s: string) => {
    switch (s) {
      case "APPROVED": return "text-green-600";
      case "REJECTED": return "text-accent";
      default: return "text-gold";
    }
  };

  if (status === "loading") {
    return <div className="text-center py-16 text-ink-faint italic">Loading...</div>;
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl text-ink">Payments</h1>
        <p className="text-ink-soft text-sm">Submit membership payments &amp; view history</p>
      </div>

      {/* Upload Form */}
      <section className="border border-line rounded-sm p-6 space-y-4 bg-paper-raised">
        <h2 className="font-display text-lg text-ink">Submit a Payment</h2>
        <p className="text-xs text-ink-faint">
          Upload a screenshot of your bank transfer or mobile payment receipt.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-sm text-ink-soft mb-1">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full max-w-xs border border-line bg-paper rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-accent transition-colors"
              required
            />
          </div>

          {/* File picker */}
          <div>
            <label className="block text-sm text-ink-soft mb-1">Payment Screenshot</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              onChange={handleFileSelect}
              className="block w-full text-sm text-ink-soft file:mr-3 file:py-2 file:px-4 file:rounded-sm file:border file:border-line file:text-sm file:bg-paper-raised file:text-ink-soft hover:file:bg-paper transition-colors"
            />
            <p className="text-[10px] text-ink-faint mt-1">PNG, JPG, GIF, WebP &middot; Max 5 MB</p>
          </div>

          {/* Preview */}
          {preview && (
            <div className="border border-line rounded-sm p-3">
              <p className="text-xs text-ink-faint mb-2">Preview:</p>
              <img
                src={preview}
                alt="Screenshot preview"
                className="max-h-48 rounded-sm object-contain"
              />
            </div>
          )}

          {/* Message */}
          {message && (
            <div
              className={`text-sm px-3 py-2 rounded-sm ${
                message.type === "success"
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-red-50 text-accent border border-accent/20"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={uploading}
            className="px-6 py-2 bg-accent text-paper-raised rounded-sm text-sm hover:bg-accent-soft transition-colors disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Submit Payment"}
          </button>
        </form>
      </section>

      <RulesOrnament />

      {/* Payment History */}
      <section className="space-y-4">
        <RulesOrnament>
          <h2 className="font-display text-xl text-ink">Payment History</h2>
        </RulesOrnament>

        {loadingPayments ? (
          <p className="text-center py-8 text-ink-faint italic">Loading history...</p>
        ) : payments.length === 0 ? (
          <p className="text-center py-8 text-ink-faint italic">No payments yet</p>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <div key={payment.id} className="border border-line rounded-sm p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-display text-lg text-ink">
                      ${payment.amount.toFixed(2)}
                    </span>
                    <span className={`ml-2 text-xs font-medium ${statusColor(payment.status)}`}>
                      {payment.status}
                    </span>
                  </div>
                  <span className="text-xs text-ink-faint">
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {payment.status === "APPROVED" && payment.pointsAwarded > 0 && (
                  <p className="text-xs text-gold">+{payment.pointsAwarded} points awarded</p>
                )}

                {payment.status === "REJECTED" && payment.adminNote && (
                  <div className="bg-paper-sunken rounded-sm p-3">
                    <p className="text-xs text-ink-faint">Admin note:</p>
                    <p className="text-xs text-ink-soft">{payment.adminNote}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
