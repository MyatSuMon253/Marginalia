"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center text-ink-faint">
        Loading...
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="max-w-2xl mx-auto mt-16 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl text-ink">Profile</h1>
        <p className="text-ink-soft text-sm">Welcome, {session.user?.name}</p>
      </div>

      <div className="border border-line rounded-sm p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-ink-faint">Name</span>
            <p className="text-ink mt-0.5">{session.user?.name}</p>
          </div>
          <div>
            <span className="text-ink-faint">Email</span>
            <p className="text-ink mt-0.5">{session.user?.email}</p>
          </div>
          <div>
            <span className="text-ink-faint">Role</span>
            <p className="text-ink mt-0.5 capitalize">{session.user?.role?.toLowerCase()}</p>
          </div>
          <div>
            <span className="text-ink-faint">Member since</span>
            <p className="text-ink mt-0.5">Today</p>
          </div>
        </div>
      </div>

      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="w-full border border-line rounded-sm py-2.5 text-sm text-ink-soft hover:text-accent hover:border-accent transition-colors"
      >
        Sign Out
      </button>
    </div>
  );
}
