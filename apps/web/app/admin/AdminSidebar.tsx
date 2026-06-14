"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/books", label: "Books", icon: "📚" },
  { href: "/admin/reviews", label: "Reviews", icon: "⭐" },
  { href: "/admin/payments", label: "Payments", icon: "💳" },
  { href: "/admin/book-requests", label: "Book Requests", icon: "📝" },
  { href: "/admin/trade-in", label: "Trade-In", icon: "🔄" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 space-y-1">
      <div className="rule-ornament mb-4">
        <h2 className="font-display text-lg text-ink">Admin</h2>
      </div>
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-sm text-sm transition-colors ${
              isActive
                ? "bg-accent/10 text-accent border border-accent/30"
                : "text-ink-soft hover:text-ink hover:bg-paper-raised border border-transparent"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </aside>
  );
}
