"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export function AuthIndicator() {
  const { data: session, status } = useSession();

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {status === "authenticated" ? (
        <Link
          href="/profile"
          className="flex items-center gap-2 bg-paper-raised border border-line rounded-full px-4 py-2 text-xs text-ink-soft hover:text-accent hover:border-accent transition-colors shadow-sm"
        >
          <span className="w-2 h-2 rounded-full bg-green-500" />
          {session.user?.name}
        </Link>
      ) : status === "unauthenticated" ? (
        <Link
          href="/login"
          className="flex items-center gap-2 bg-paper-raised border border-line rounded-full px-4 py-2 text-xs text-ink-soft hover:text-accent hover:border-accent transition-colors shadow-sm"
        >
          Sign In
        </Link>
      ) : null}
    </div>
  );
}
