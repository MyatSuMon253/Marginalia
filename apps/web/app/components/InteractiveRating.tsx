"use client";

import { useState } from "react";
import { StarRating } from "./StarRating";

interface InteractiveRatingProps {
  onRate: (rating: number) => void;
  currentRating?: number;
}

export function InteractiveRating({ onRate, currentRating = 0 }: InteractiveRatingProps) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onRate(star)}
          className={`text-xl transition-colors ${
            star <= (hovered || currentRating) ? "text-gold" : "text-ink-faint"
          } hover:text-gold`}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
