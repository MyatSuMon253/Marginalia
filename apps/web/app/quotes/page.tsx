"use client";

import { useState, useEffect } from "react";
import { RulesOrnament } from "@/app/components/RulesOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Quote {
  id: string;
  content: string;
  pageNo: number | null;
  book: { id: string; title: string; author: string };
}

interface RandomQuote extends Quote {
  createdAt: string;
}

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [randomQuote, setRandomQuote] = useState<RandomQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [randomLoading, setRandomLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadQuotes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      const res = await fetch(`${API_URL}/api/v1/quotes?${params}`);
      const data = await res.json();
      setQuotes(data.data || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Failed to load quotes:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadRandom = async () => {
    setRandomLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/quotes/random`);
      const data = await res.json();
      if (data) setRandomQuote(data);
    } catch (err) {
      console.error("Failed to load random quote:", err);
    } finally {
      setRandomLoading(false);
    }
  };

  useEffect(() => {
    loadQuotes();
  }, [page]);

  useEffect(() => {
    loadRandom();
  }, []);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl text-ink">Quotes</h1>
        <p className="text-ink-soft text-sm">Words worth remembering</p>
      </div>

      {/* Random Quote of the Moment */}
      <section className="border border-line rounded-sm p-8 text-center space-y-4 bg-paper-raised">
        <p className="text-xs uppercase tracking-wider text-ink-faint">Random Quote</p>
        {randomLoading ? (
          <p className="text-ink-faint italic">Drawing a quote...</p>
        ) : randomQuote ? (
          <>
            <blockquote className="text-lg sm:text-xl text-ink italic leading-relaxed font-display">
              &ldquo;{randomQuote.content}&rdquo;
            </blockquote>
            <div className="text-sm text-ink-soft">
              — {randomQuote.book?.title || "Unknown"}
              <span className="text-ink-faint"> by {randomQuote.book?.author || "Unknown"}</span>
              {randomQuote.pageNo && <span className="text-ink-faint"> (p. {randomQuote.pageNo})</span>}
            </div>
            <button
              onClick={loadRandom}
              className="inline-block mt-2 px-4 py-2 border border-line rounded-sm text-sm text-ink-soft hover:bg-paper transition-colors"
            >
              ↻ Another
            </button>
          </>
        ) : (
          <p className="text-ink-faint italic">No quotes yet</p>
        )}
      </section>

      <RulesOrnament />

      {/* All Quotes */}
      <section className="space-y-4">
        <RulesOrnament>
          <h2 className="font-display text-xl text-ink">Notable Passages</h2>
        </RulesOrnament>

        {loading ? (
          <p className="text-center py-12 text-ink-faint italic">Loading quotes...</p>
        ) : quotes.length === 0 ? (
          <p className="text-center py-12 text-ink-faint italic">No quotes found</p>
        ) : (
          <div className="space-y-4">
            {quotes.map((quote) => (
              <div key={quote.id} className="border border-line rounded-sm p-5 space-y-2">
                <blockquote className="text-ink-soft italic leading-relaxed">
                  &ldquo;{quote.content}&rdquo;
                </blockquote>
                <div className="text-xs text-ink-faint">
                  — {quote.book?.title || "Unknown"}
                  <span className="text-ink-faint"> by {quote.book?.author || "Unknown"}</span>
                  {quote.pageNo && <span> (p. {quote.pageNo})</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 text-sm border border-line rounded-sm hover:bg-paper-raised transition-colors disabled:opacity-30"
            >
              ← Prev
            </button>
            <span className="text-sm text-ink-faint">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 text-sm border border-line rounded-sm hover:bg-paper-raised transition-colors disabled:opacity-30"
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
