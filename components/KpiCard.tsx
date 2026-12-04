import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
  tone?: "cyan" | "amber" | "red" | "emerald";
};

const tones = {
  cyan: "text-cyan-400 bg-cyan-400/10",
  amber: "text-amber-400 bg-amber-400/10",
  red: "text-red-400 bg-red-400/10",
  emerald: "text-emerald-400 bg-emerald-400/10",
};

export default function KpiCard({ label, value, sub, icon: Icon, tone = "cyan" }: Props) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <span className={`rounded-lg p-2 ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-white tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{sub}</p>
    </div>
  );
}
