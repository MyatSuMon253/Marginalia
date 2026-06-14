import Link from "next/link";
import { BookCover } from "./BookCover";
import { StarRating } from "./StarRating";

interface BookCardProps {
  slug: string;
  title: string;
  author: string;
  rating: number;
  reviewCount: number;
  description: string;
}

export function BookCard({ slug, title, author, rating, reviewCount, description }: BookCardProps) {
  return (
    <Link
      href={`/books/${slug}`}
      className="group block border border-line rounded-sm p-5 hover:bg-paper-raised transition-colors space-y-3"
    >
      <div className="flex gap-4">
        <BookCover title={title} author={author} size="sm" />
        <div className="flex-1 min-w-0 space-y-1">
          <h3 className="font-display text-lg text-ink group-hover:text-accent transition-colors leading-tight">
            {title}
          </h3>
          <p className="text-sm text-ink-soft">{author}</p>
          <StarRating rating={rating} size="sm" />
          <span className="text-xs text-ink-faint ml-1">
            {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>
      <p className="text-sm text-ink-soft leading-relaxed line-clamp-2">
        {description}
      </p>
    </Link>
  );
}
