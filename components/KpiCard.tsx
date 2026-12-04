import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string;
  sub: string;
  icon?: LucideIcon;
  tone?: "neutral" | "good" | "warn" | "bad";
};

const toneText = {
  neutral: "text-ink",
  good: "text-emerald-700",
  warn: "text-amber-700",
  bad: "text-accent",
};

export default function KpiCard({ label, value, sub, icon: Icon, tone = "neutral" }: Props) {
  return (
    <div className="card px-5 py-4">
      <p className="eyebrow flex items-center gap-1.5">
        {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />}
        {label}
      </p>
      <p className={`mt-3 font-display text-[2.6rem] leading-none font-bold tracking-[-0.03em] tabular-nums ${toneText[tone]}`}>
        {value}
      </p>
      <p className="mt-2 text-[13px] text-muted">{sub}</p>
    </div>
  );
}
