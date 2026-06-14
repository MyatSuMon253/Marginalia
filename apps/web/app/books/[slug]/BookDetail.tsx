"use client";

import { useState, useEffect } from "react";
import { BookCover } from "@/app/components/BookCover";
import { StarRating } from "@/app/components/StarRating";
import { RulesOrnament } from "@/app/components/RulesOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BookData {
  id: string;
  title: string;
  author: string;
  category: string;
  subCategory: string | null;
  description: string | null;
  pageCount: number | null;
  publishedYear: number | null;
  isbn: string | null;
  isForSale: boolean;
  salePrice: number | null;
  isForBorrow: boolean;
  quotes: { id: string; content: string; pageNo: number | null }[];
  _count: { reviews: number; borrows: number };
}

export function BookDetail({ id }: { id: string }) {
  const [book, setBook] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/v1/books/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Book not found");
        return r.json();
      })
      .then(setBook)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="text-center py-16 text-ink-faint italic">Loading...</div>;
  }

  if (error || !book) {
    return (
      <div className="text-center py-16 space-y-2">
        <p className="text-ink-faint italic">{error || "Book not found"}</p>
      </div>
    );
  }

  return (
    <article className="space-y-8">
      {/* Header */}
      <div className="flex gap-6 items-start">
        <BookCover title={book.title} author={book.author} size="lg" className="hidden sm:flex" />
        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl text-ink leading-tight">{book.title}</h1>
          <p className="text-lg text-ink-soft">{book.author}</p>
          <div className="flex gap-3 text-xs text-ink-faint flex-wrap">
            <span className="border border-line rounded-full px-2.5 py-0.5">{book.category}</span>
            {book.subCategory && <span className="border border-line rounded-full px-2.5 py-0.5">{book.subCategory}</span>}
            {book.publishedYear && <span>Published {book.publishedYear}</span>}
            {book.pageCount && <span>{book.pageCount} pages</span>}
            {book.isbn && <span>ISBN {book.isbn}</span>}
          </div>
          <div className="flex gap-3 text-sm">
            {book.isForBorrow && (
              <span className="bg-paper-sunken rounded-sm px-3 py-1 text-ink-soft">📖 Available for borrow</span>
            )}
            {book.isForSale && book.salePrice && (
              <span className="bg-paper-sunken rounded-sm px-3 py-1 text-ink-soft">💰 ${book.salePrice.toFixed(2)}</span>
            )}
          </div>
        </div>
      </div>

      <RulesOrnament />

      {/* Description */}
      {book.description && (
        <div className="text-ink-soft leading-relaxed">{book.description}</div>
      )}

      {/* Quotes from this book */}
      {book.quotes.length > 0 && (
        <section className="space-y-4">
          <RulesOrnament>
            <h2 className="font-display text-lg text-ink">Notable Quotes</h2>
          </RulesOrnament>
          <div className="space-y-3">
            {book.quotes.map((q) => (
              <blockquote key={q.id} className="border-l-2 border-accent pl-4 py-1">
                <p className="text-ink-soft italic leading-relaxed">&ldquo;{q.content}&rdquo;</p>
                {q.pageNo && <cite className="text-xs text-ink-faint mt-1 block">— page {q.pageNo}</cite>}
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
