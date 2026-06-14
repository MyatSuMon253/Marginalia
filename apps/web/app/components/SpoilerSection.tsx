"use client";

import { useState } from "react";

interface SpoilerSectionProps {
  children: React.ReactNode;
}

export function SpoilerSection({ children }: SpoilerSectionProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="border border-line rounded-sm p-4 space-y-2">
      <button
        onClick={() => setRevealed((v) => !v)}
        className="text-xs text-ink-faint hover:text-accent transition-colors uppercase tracking-wide"
      >
        {revealed ? "Hide Spoiler" : "Show Spoiler"}
      </button>
      <div className={revealed ? "" : "blur-sm select-none cursor-pointer"} onClick={() => setRevealed(true)}>
        {children}
      </div>
    </div>
  );
}
