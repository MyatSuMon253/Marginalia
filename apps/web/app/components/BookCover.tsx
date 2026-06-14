interface BookCoverProps {
  title: string;
  author: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { w: "w-14", h: "h-20", text: "text-[9px]", authorText: "text-[7px]" },
  md: { w: "w-24", h: "h-36", text: "text-xs", authorText: "text-[10px]" },
  lg: { w: "w-32", h: "h-48", text: "text-sm", authorText: "text-xs" },
};

export function BookCover({ title, author, size = "md", className = "" }: BookCoverProps) {
  const s = sizeMap[size];
  const initials = title
    .split(" ")
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <div
      className={`${s.w} ${s.h} flex-shrink-0 bg-paper-sunken border border-line rounded-[2px] flex flex-col items-center justify-center p-1 text-center ${className}`}
    >
      <span className={`${s.text} font-display text-ink-soft leading-tight`}>
        {initials}
      </span>
      <span className={`${s.authorText} text-ink-faint mt-0.5`}>{author.split(" ").pop()}</span>
    </div>
  );
}
