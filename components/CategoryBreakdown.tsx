function barColor(score: number) {
  if (score >= 70) return "bg-red-500";
  if (score >= 50) return "bg-orange-500";
  if (score >= 30) return "bg-yellow-400";
  return "bg-emerald-500";
}

export default function CategoryBreakdown({ items }: { items: { name: string; score: number }[] }) {
  return (
    <ul className="space-y-4">
      {items.map((c) => (
        <li key={c.name}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-slate-300">{c.name}</span>
            <span className="tabular-nums text-slate-400">{c.score}/100</span>
          </div>
          <div className="h-2 rounded-full bg-white/5">
            <div className={`h-2 rounded-full ${barColor(c.score)}`} style={{ width: `${c.score}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
