"use client";

import { useState, useEffect } from "react";
import { RulesOrnament } from "@/app/components/RulesOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface SummaryBook {
  id: string;
  title: string;
  author: string;
  description: string | null;
  coverImageUrl: string | null;
}

interface YouTubeLink {
  id: string;
  title: string;
  author: string;
  category: string;
}

export default function AudioPage() {
  const [summaries, setSummaries] = useState<SummaryBook[]>([]);
  const [youTubeBooks, setYouTubeBooks] = useState<YouTubeLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [summariesRes, youtubeRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/audio/summaries`),
          fetch(`${API_URL}/api/v1/audio/youtube`),
        ]);
        const summariesData = await summariesRes.json();
        const youtubeData = await youtubeRes.json();
        setSummaries(summariesData);
        setYouTubeBooks(youtubeData);
      } catch (err) {
        console.error("Failed to load audio data:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16 text-ink-faint italic">Loading audio section...</div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl text-ink">Audio &amp; Summaries</h1>
        <p className="text-ink-soft text-sm">Listen while you read, or get the highlights</p>
      </div>

      {/* Book Summaries */}
      {summaries.length > 0 && (
        <section className="space-y-4">
          <RulesOrnament>
            <h2 className="font-display text-xl text-ink">Book Summaries</h2>
          </RulesOrnament>
          <p className="text-xs text-ink-faint">
            Concise summaries of non-fiction &mdash; perfect for getting the key ideas quickly.
          </p>

          <div className="grid gap-3">
            {summaries.map((book) => (
              <div
                key={book.id}
                className="border border-line rounded-sm p-4 flex items-start gap-3"
              >
                <div className="w-10 h-14 flex-shrink-0 bg-paper-sunken border border-line rounded-[2px] flex items-center justify-center">
                  <span className="text-[8px] font-display text-ink-faint text-center px-0.5">
                    {book.title
                      .split(" ")
                      .filter((w) => w.length > 2)
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-base text-ink">{book.title}</h3>
                  <p className="text-xs text-ink-soft">{book.author}</p>
                  {book.description && (
                    <p className="text-xs text-ink-faint mt-1 leading-relaxed line-clamp-2">
                      {book.description}
                    </p>
                  )}
                  <button className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 border border-line rounded-sm text-xs text-ink-soft hover:bg-paper-raised transition-colors">
                    <span>▶</span> Listen to Summary
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* YouTube Talks & Reviews */}
      {youTubeBooks.length > 0 && (
        <section className="space-y-4">
          <RulesOrnament>
            <h2 className="font-display text-xl text-ink">YouTube Talks &amp; Reviews</h2>
          </RulesOrnament>
          <p className="text-xs text-ink-faint">
            Video discussions, author talks, and deep dives into our collection.
          </p>

          <div className="grid gap-3">
            {youTubeBooks.map((book) => (
              <div
                key={book.id}
                className="border border-line rounded-sm p-4 flex items-center gap-3"
              >
                <div className="w-10 h-14 flex-shrink-0 bg-paper-sunken border border-line rounded-[2px] flex items-center justify-center">
                  <span className="text-[8px] font-display text-ink-faint text-center px-0.5">▶</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-sm text-ink">{book.title}</h3>
                  <p className="text-xs text-ink-soft">{book.author}</p>
                  <span className="inline-block mt-0.5 text-[10px] uppercase tracking-wider text-ink-faint border border-line rounded-full px-2 py-0.5">
                    {book.category}
                  </span>
                </div>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(book.title + " " + book.author + " review")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 px-3 py-1.5 border border-line rounded-sm text-xs text-ink-soft hover:bg-paper-raised transition-colors"
                >
                  Search YouTube
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {summaries.length === 0 && youTubeBooks.length === 0 && (
        <div className="text-center py-16 space-y-2">
          <p className="text-ink-faint italic">No audio content available yet</p>
          <p className="text-xs text-ink-faint">Check back soon</p>
        </div>
      )}
    </div>
  );
}
