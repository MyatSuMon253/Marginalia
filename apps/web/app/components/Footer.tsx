import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap justify-center gap-6 text-xs text-ink-faint mb-4">
          <Link href="/books" className="hover:text-ink-soft transition-colors">Books</Link>
          <Link href="/quotes" className="hover:text-ink-soft transition-colors">Quotes</Link>
          <Link href="/book-club" className="hover:text-ink-soft transition-colors">Book Club</Link>
          <Link href="/audio" className="hover:text-ink-soft transition-colors">Audio</Link>
        </div>
        <p className="text-center text-ink-faint text-sm">
          &copy; {new Date().getFullYear()} Marginalia. For the love of words.
        </p>
      </div>
    </footer>
  );
}
