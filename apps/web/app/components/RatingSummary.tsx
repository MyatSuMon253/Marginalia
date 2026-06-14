import { StarRating } from "./StarRating";

interface RatingSummaryProps {
  average: number;
  total: number;
  distribution: Record<number, number>; // { 1: count, 2: count, ... }
}

export function RatingSummary({ average, total, distribution }: RatingSummaryProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="font-display text-3xl text-ink">{average.toFixed(1)}</span>
        <div>
          <StarRating rating={average} size="lg" />
          <p className="text-xs text-ink-faint">{total} {total === 1 ? "rating" : "ratings"}</p>
        </div>
      </div>
      <div className="space-y-1">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star] ?? 0;
          const pct = total ? (count / total) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-2 text-xs text-ink-soft">
              <span className="w-3 text-right">{star}</span>
              <span className="text-gold">★</span>
              <div className="flex-1 h-2 bg-paper-sunken rounded-full overflow-hidden">
                <div className="h-full bg-gold rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-6 text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
