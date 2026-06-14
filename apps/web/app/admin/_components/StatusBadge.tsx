interface StatusBadgeProps {
  status: string;
}

const colors: Record<string, string> = {
  APPROVED: "bg-green-500/10 text-green-700 border-green-500/30",
  ACCEPTED: "bg-green-500/10 text-green-700 border-green-500/30",
  REJECTED: "bg-accent/10 text-accent border-accent/30",
  PENDING: "bg-gold/10 text-gold border-gold/30",
  BORROWED: "bg-blue-500/10 text-blue-700 border-blue-500/30",
  RETURNED: "bg-green-500/10 text-green-700 border-green-500/30",
  OVERDUE: "bg-accent/10 text-accent border-accent/30",
  FULFILLED: "bg-green-500/10 text-green-700 border-green-500/30",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = colors[status] || "bg-paper-sunken text-ink-faint border-line";

  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}
    >
      {status}
    </span>
  );
}
