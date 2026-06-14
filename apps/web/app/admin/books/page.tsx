"use client";

import { useState, useEffect } from "react";
import { useAdminApi } from "@/lib/admin/use-admin-api";
import { Pagination } from "../_components/Pagination";
import { StatusBadge } from "../_components/StatusBadge";

export default function AdminBooksPage() {
  const api = useAdminApi();
  const [books, setBooks] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "Fiction",
    isbn: "",
    description: "",
    salePrice: "",
    totalCopies: "1",
    isForBorrow: true,
    isForSale: true,
  });

  const loadBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (search) params.set("search", search);
      const res: any = await api.getBooks(params.toString());
      setBooks(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadBooks();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createBook({
        ...form,
        salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
        totalCopies: parseInt(form.totalCopies),
      });
      setShowForm(false);
      setForm({
        title: "", author: "", category: "Fiction", isbn: "",
        description: "", salePrice: "", totalCopies: "1",
        isForBorrow: true, isForSale: true,
      });
      loadBooks();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create book");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this book?")) return;
    try {
      await api.deleteBook(id);
      loadBooks();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-ink">Books</h1>
          <p className="text-sm text-ink-faint mt-1">{total} total books</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-accent text-paper-raised rounded-sm text-sm hover:bg-accent-soft transition-colors"
        >
          {showForm ? "Cancel" : "+ Add Book"}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="border border-line rounded-sm p-5 space-y-4 bg-paper-raised">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-ink-faint">Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-ink-faint">Author *</label>
              <input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-ink-faint">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper">
                {["Fiction", "Non-Fiction", "Science Fiction", "Fantasy", "History", "Self-Help", "Business", "Science", "Philosophy"].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-ink-faint">ISBN</label>
              <input value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-ink-faint">Sale Price ($)</label>
              <input type="number" step="0.01" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-ink-faint">Copies</label>
              <input type="number" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-ink-faint">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm bg-paper" />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isForSale} onChange={(e) => setForm({ ...form, isForSale: e.target.checked })} />
              For Sale
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isForBorrow} onChange={(e) => setForm({ ...form, isForBorrow: e.target.checked })} />
              For Borrow
            </label>
          </div>
          <button type="submit" className="px-4 py-2 bg-accent text-paper-raised rounded-sm text-sm hover:bg-accent-soft transition-colors">
            Create Book
          </button>
        </form>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or author..."
          className="flex-1 border border-line rounded-sm px-3 py-2 text-sm bg-paper-raised"
        />
        <button type="submit" className="px-4 py-2 border border-line rounded-sm text-sm hover:bg-paper-raised transition-colors">
          Search
        </button>
      </form>

      {/* Table */}
      {loading ? (
        <p className="text-ink-faint italic py-8 text-center">Loading...</p>
      ) : books.length === 0 ? (
        <p className="text-ink-faint italic py-8 text-center">No books found</p>
      ) : (
        <div className="border border-line rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-paper-sunken text-ink-soft text-left">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Author</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Copies</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {books.map((book: any) => (
                <tr key={book.id} className="hover:bg-paper-raised transition-colors">
                  <td className="px-4 py-3 text-ink">{book.title}</td>
                  <td className="px-4 py-3 text-ink-soft">{book.author}</td>
                  <td className="px-4 py-3 text-ink-faint">{book.category}</td>
                  <td className="px-4 py-3">{book.isForSale ? `$${book.salePrice}` : "—"}</td>
                  <td className="px-4 py-3">{book.availableCopies}/{book.totalCopies}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="text-xs text-accent hover:text-accent-soft transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-line px-4 py-3">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
