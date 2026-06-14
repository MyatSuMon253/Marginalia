import { auth } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function getAccessToken(): Promise<string | null> {
  const session = await auth();
  return session?.accessToken ?? null;
}

async function adminFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAccessToken();
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export const adminApi = {
  // Books
  getBooks: (params?: string) => adminFetch(`/books/admin${params ? `?${params}` : ""}`),
  createBook: (data: unknown) =>
    adminFetch("/books", { method: "POST", body: JSON.stringify(data) }),
  updateBook: (id: string, data: unknown) =>
    adminFetch(`/books/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBook: (id: string) =>
    adminFetch(`/books/${id}`, { method: "DELETE" }),

  // Reviews
  getReviews: (params?: string) => adminFetch(`/reviews/admin${params ? `?${params}` : ""}`),
  approveReview: (id: string) =>
    adminFetch(`/reviews/${id}/approve`, { method: "POST" }),
  rejectReview: (id: string) =>
    adminFetch(`/reviews/${id}/reject`, { method: "POST" }),

  // Payments
  getPayments: (params?: string) => adminFetch(`/payments${params ? `?${params}` : ""}`),
  approvePayment: (id: string) =>
    adminFetch(`/payments/${id}/approve`, { method: "POST" }),
  rejectPayment: (id: string, adminNote?: string) =>
    adminFetch(`/payments/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ status: "REJECTED", adminNote }),
    }),

  // Book Requests
  getBookRequests: (params?: string) => adminFetch(`/book-requests${params ? `?${params}` : ""}`),
  fulfillBookRequest: (id: string) =>
    adminFetch(`/book-requests/${id}/fulfill`, { method: "POST" }),

  // Trade-ins
  getTradeIns: (params?: string) => adminFetch(`/trade-in${params ? `?${params}` : ""}`),
  reviewTradeIn: (id: string, data: { tradeValue: number; status: "ACCEPTED" | "REJECTED" }) =>
    adminFetch(`/trade-in/${id}/review`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
