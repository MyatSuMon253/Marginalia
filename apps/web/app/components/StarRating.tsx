interface StarRatingProps {
  rating: number;
  size?: "sm" | "md" | "lg";
}

const sizeMap = { sm: "text-sm", md: "text-base", lg: "text-lg" };

export function StarRating({ rating, size = "md" }: StarRatingProps) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <span className={`${sizeMap[size]} text-gold`} aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(full)}
      {half ? "½" : ""}
      {"☆".repeat(empty)}
    </span>
  );
}
