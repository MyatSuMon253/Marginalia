"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { RulesOrnament } from "@/app/components/RulesOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BookClubPick {
  id: string;
  month: number;
  year: number;
  meetingDate: string | null;
  meetingLink: string | null;
  description: string | null;
  book: {
    id: string;
    title: string;
    author: string;
    category: string;
    coverImageUrl: string | null;
  };
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function BookClubPage() {
  const [current, setCurrent] = useState<BookClubPick[]>([]);
  const [upcoming, setUpcoming] = useState<BookClubPick[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [currentRes, upcomingRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/book-club/current`),
          fetch(`${API_URL}/api/v1/book-club/upcoming`),
        ]);
        const currentData = await currentRes.json();
        const upcomingData = await upcomingRes.json();
        setCurrent(currentData);
        setUpcoming(upcomingData);
      } catch (err) {
        console.error("Failed to load book club data:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="text-center py-16 text-ink-faint italic">Loading book club...</div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl text-ink">Book Club</h1>
        <p className="text-ink-soft text-sm">Read together, discuss deeper</p>
      </div>

      {/* Current Month */}
      {current.length > 0 && (
        <section className="space-y-4">
          <RulesOrnament>
            <h2 className="font-display text-xl text-ink">
              This Month&rsquo;s Pick
            </h2>
          </RulesOrnament>

          {current.map((pick) => {
            const now = new Date();
            const monthName = MONTHS[pick.month - 1];
            return (
              <div
                key={pick.id}
                className="border border-line rounded-sm p-6 space-y-4 bg-paper-raised"
              >
                <div className="flex items-start gap-4">
                  {/* Book cover placeholder */}
                  <div className="w-20 h-28 flex-shrink-0 bg-paper-sunken border border-line rounded-[2px] flex items-center justify-center">
                    <span className="text-lg font-display text-ink-faint text-center px-1 leading-tight">
                      {pick.book.title
                        .split(" ")
                        .filter((w) => w.length > 2)
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div>
                      <h3 className="font-display text-xl text-ink">{pick.book.title}</h3>
                      <p className="text-sm text-ink-soft">{pick.book.author}</p>
                      <span className="inline-block mt-1 text-[10px] uppercase tracking-wider text-ink-faint border border-line rounded-full px-2 py-0.5">
                        {pick.book.category}
                      </span>
                    </div>

                    <div className="text-xs text-ink-faint space-y-1">
                      <p>{monthName} {pick.year}</p>
                      {pick.meetingDate && (
                        <p>📅 {formatDate(pick.meetingDate)}</p>
                      )}
                      {pick.meetingLink && (
                        <p>
                          🔗{" "}
                          <a
                            href={pick.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent hover:underline"
                          >
                            Join meeting
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {pick.description && (
                  <div className="border-t border-line pt-3">
                    <p className="text-sm text-ink-soft leading-relaxed">
                      {pick.description}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <section className="space-y-4">
          <RulesOrnament>
            <h2 className="font-display text-xl text-ink">Coming Up</h2>
          </RulesOrnament>

          <div className="grid gap-4">
            {upcoming.map((pick) => {
              const monthName = MONTHS[pick.month - 1];
              const isFuture =
                pick.year > new Date().getFullYear() ||
                (pick.year === new Date().getFullYear() &&
                  pick.month > new Date().getMonth() + 1);

              return (
                <div
                  key={pick.id}
                  className={`border rounded-sm p-5 space-y-3 ${
                    isFuture
                      ? "border-line hover:bg-paper-raised"
                      : "border-line/50 text-ink-faint"
                  } transition-colors`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-20 flex-shrink-0 bg-paper-sunken border border-line rounded-[2px] flex items-center justify-center">
                      <span className="text-[9px] font-display text-ink-faint text-center px-1">
                        {pick.book.title
                          .split(" ")
                          .filter((w) => w.length > 2)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-base text-ink">
                        {pick.book.title}
                      </h3>
                      <p className="text-xs text-ink-soft">{pick.book.author}</p>
                      <p className="text-xs text-ink-faint mt-1">
                        {monthName} {pick.year}
                        {pick.meetingDate && ` · ${formatDate(pick.meetingDate)}`}
                      </p>
                    </div>
                  </div>
                  {pick.description && (
                    <p className="text-xs text-ink-soft leading-relaxed line-clamp-2">
                      {pick.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty state */}
      {current.length === 0 && upcoming.length === 0 && (
        <div className="text-center py-16 space-y-2">
          <p className="text-ink-faint italic">No book club picks scheduled yet</p>
          <p className="text-xs text-ink-faint">Check back soon for upcoming reads</p>
        </div>
      )}
    </div>
  );
}
