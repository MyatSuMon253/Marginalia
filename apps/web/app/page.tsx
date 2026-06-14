import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="text-center space-y-4 pt-12 pb-8">
        <h1 className="font-display text-5xl sm:text-6xl text-ink">
          Marginalia
        </h1>
        <p className="text-ink-soft text-lg max-w-xl mx-auto leading-relaxed">
          A quiet corner for readers — thoughtful reviews, curated summaries,
          and conversations between the lines.
        </p>
      </section>

      {/* Recent reviews grid — placeholder */}
      <section className="space-y-6">
        <div className="rule-ornament">
          <h2 className="font-display text-xl text-ink">Recent &amp; Noteworthy</h2>
        </div>
        <p className="text-ink-faint text-center py-12 italic">
          Reviews are being transcribed from the reading journal. Check back soon.
        </p>
      </section>
    </div>
  );
}
