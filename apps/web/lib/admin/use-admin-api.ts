"use client";

import { useSession } from "next-auth/react";
import { useCallback } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function useAdminApi() {
  const { data: session } = useSession();

  const apiFetch = useCallback(
    async <T = unknown>(path: string, options: RequestInit = {}): Promise<T> => {
      const res = await fetch(`${API_URL}/api/v1${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(session?.accessToken
            ? { Authorization: `Bearer ${session.accessToken}` }
            : {}),
          ...options.headers,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Request failed" }));
        throw new Error(err.message || `HTTP ${res.status}`);
      }

      return res.json();
    },
    [session?.accessToken]
  );

  return {
    // Books
    getBooks: (params?: string) => apiFetch(`/books/admin${params ? `?${params}` : ""}`),
    createBook: (data: unknown) => apiFetch("/books", { method: "POST", body: JSON.stringify(data) }),
    updateBook: (id: string, data: unknown) => apiFetch(`/books/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteBook: (id: string) => apiFetch(`/books/${id}`, { method: "DELETE" }),

    // Reviews
    getReviews: (params?: string) => apiFetch(`/reviews/admin${params ? `?${params}` : ""}`),
    approveReview: (id: string) => apiFetch(`/reviews/${id}/approve`, { method: "POST" }),
    rejectReview: (id: string) => apiFetch(`/reviews/${id}/reject`, { method: "POST" }),

    // Payments
    getPayments: (params?: string) => apiFetch(`/payments${params ? `?${params}` : ""}`),
    approvePayment: (id: string) => apiFetch(`/payments/${id}/approve`, { method: "POST" }),
    rejectPayment: (id: string, adminNote?: string) =>
      apiFetch(`/payments/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ status: "REJECTED", adminNote }),
      }),

    // Book Requests
    getBookRequests: (params?: string) => apiFetch(`/book-requests${params ? `?${params}` : ""}`),
    fulfillBookRequest: (id: string) => apiFetch(`/book-requests/${id}/fulfill`, { method: "POST" }),

    // Trade-ins
    getTradeIns: (params?: string) => apiFetch(`/trade-in${params ? `?${params}` : ""}`),
    reviewTradeIn: (id: string, data: { tradeValue: number; status: "ACCEPTED" | "REJECTED" }) =>
      apiFetch(`/trade-in/${id}/review`, { method: "POST", body: JSON.stringify(data) }),
  };
}
