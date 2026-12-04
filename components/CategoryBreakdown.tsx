function barColor(score: number) {
  if (score >= 70) return "bg-accent";
  if (score >= 50) return "bg-[#d9733f]";
  if (score >= 30) return "bg-[#c08a2c]";
  return "bg-[#3f7d58]";
}

export default function CategoryBreakdown({ items }: { items: { name: string; score: number }[] }) {
  return (
    <ul className="space-y-4">
      {items.map((c) => (
        <li key={c.name}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-ink-2">{c.name}</span>
            <span className="tabular-nums text-muted">{c.score}/100</span>
          </div>
          <div className="h-2 rounded-full bg-sunken">
            <div className={`h-2 rounded-full ${barColor(c.score)}`} style={{ width: `${c.score}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
