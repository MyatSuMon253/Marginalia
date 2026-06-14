"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BookCover } from "@/app/components/BookCover";
import { RulesOrnament } from "@/app/components/RulesOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string | null;
  salePrice: number | null;
  isForSale: boolean;
  isForBorrow: boolean;
  coverImageUrl: string | null;
  createdAt: string;
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<string[]>([]);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (search) params.set("search", search);
      if (category) params.set("category", category);

      const res = await fetch(`${API_URL}/api/v1/books?${params}`);
      const data = await res.json();

      let sorted = [...data.data];
      if (sort === "title-asc") {
        sorted.sort((a: Book, b: Book) => a.title.localeCompare(b.title));
      } else if (sort === "title-desc") {
        sorted.sort((a: Book, b: Book) => b.title.localeCompare(a.title));
      }
      // "newest" is the default API order (by createdAt desc)

      setBooks(sorted);
      setTotalPages(data.totalPages);

      const cats = [...new Set(data.data.map((b: Book) => b.category))] as string[];
      setCategories((prev) => {
        const merged = new Set([...prev, ...cats]);
        return [...merged].sort();
      });
    } catch (err) {
      console.error("Failed to load books:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [page, category, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadBooks();
  };
console.log(books)
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl text-ink">Browse Books</h1>
        <p className="text-ink-soft text-sm">Discover your next read</p>
      </div>

      {/* Search, Filter, Sort */}
      <div className="flex flex-wrap gap-3 items-start">
        <form onSubmit={handleSearch} className="flex-1 min-w-50 flex gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or author..."
            className="flex-1 border border-line bg-paper-raised rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-accent transition-colors"
          />
          <button
            type="submit"
            className="px-4 py-2 border border-line rounded-sm text-sm text-ink-soft hover:bg-paper-raised transition-colors"
          >
            Search
          </button>
        </form>

        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="border border-line bg-paper-raised rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-accent transition-colors"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
          className="border border-line bg-paper-raised rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-accent transition-colors"
        >
          <option value="newest">Newest First</option>
          <option value="title-asc">Title A–Z</option>
          <option value="title-desc">Title Z–A</option>
        </select>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="text-center py-16 text-ink-faint italic">Loading books...</div>
      ) : books.length === 0 ? (
        <div className="text-center py-16 space-y-2">
          <p className="text-ink-faint italic">No books found</p>
          <p className="text-xs text-ink-faint">
            Try a different search term or browse all categories
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs text-ink-faint">{totalPages * 12} books · Page {page} of {totalPages}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="group border border-line rounded-sm p-4 hover:bg-paper-raised transition-colors space-y-3"
              >
                <div className="flex gap-3">
                  <BookCover title={book.title} author={book.author} size="sm" />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-base text-ink group-hover:text-accent transition-colors leading-tight line-clamp-2">
                      {book.title}
                    </h2>
                    <p className="text-xs text-ink-soft mt-0.5">{book.author}</p>
                    <span className="inline-block mt-1 text-[10px] uppercase tracking-wider text-ink-faint border border-line rounded-full px-2 py-0.5">
                      {book.category}
                    </span>
                  </div>
                </div>
                {book.description && (
                  <p className="text-xs text-ink-soft leading-relaxed line-clamp-2">
                    {book.description}
                  </p>
                )}
                <div className="flex gap-3 text-xs text-ink-faint">
                  {book.isForBorrow && <span>📖 Borrow</span>}
                  {book.isForSale && <span>💰 ${book.salePrice?.toFixed(2)}</span>}
                </div>
              </Link>
            ))}
          </div>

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
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, page - 2);
                const n = start + i;
                if (n > totalPages) return null;
                return (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`px-3 py-1.5 text-sm border rounded-sm transition-colors ${
                      n === page
                        ? "bg-accent text-paper-raised border-accent"
                        : "border-line text-ink-soft hover:bg-paper-raised"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 text-sm border border-line rounded-sm hover:bg-paper-raised transition-colors disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
