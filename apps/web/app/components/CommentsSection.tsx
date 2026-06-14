interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

interface CommentsSectionProps {
  comments: Comment[];
}

export function CommentsSection({ comments }: CommentsSectionProps) {
  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-ink-faint italic">
        No comments yet. Be the first to share your thoughts.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((c) => (
        <div key={c.id} className="border border-line rounded-sm p-4 space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-ink">{c.author}</span>
            <span className="text-xs text-ink-faint">{c.createdAt}</span>
          </div>
          <p className="text-sm text-ink-soft leading-relaxed">{c.content}</p>
        </div>
      ))}
    </div>
  );
}
