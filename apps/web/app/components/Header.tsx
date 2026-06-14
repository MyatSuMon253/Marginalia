"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export function Header() {
  const { data: session, status } = useSession();
  const [mounted, setMounted] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <header className="border-b border-line">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-display text-xl text-ink hover:text-accent transition-colors">
          Marginalia
        </Link>
        <nav className="flex items-center gap-5 text-sm text-ink-soft">
          <Link href="/books" className="hover:text-accent transition-colors">Books</Link>
          <Link href="/quotes" className="hover:text-accent transition-colors">Quotes</Link>
          <Link href="/book-club" className="hover:text-accent transition-colors">Book Club</Link>
          <Link href="/audio" className="hover:text-accent transition-colors">Audio</Link>
          {mounted && status === "authenticated" && (
            <>
              <Link href="/payments" className="hover:text-accent transition-colors">Payments</Link>
              <Link href="/profile" className="hover:text-accent transition-colors">
                {session?.user?.name}
              </Link>
            </>
          )}
          {mounted && status === "unauthenticated" && (
            <Link href="/login" className="hover:text-accent transition-colors">
              Sign In
            </Link>
          )}
          {mounted && (
            <button
              onClick={toggle}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-line hover:border-accent transition-colors"
              aria-label="Toggle dark mode"
            >
              {dark ? "☀️" : "🕯️"}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
