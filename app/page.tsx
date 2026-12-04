import { AlertTriangle, DollarSign, ShieldCheck, ListChecks } from "lucide-react";
import KpiCard from "@/components/KpiCard";
import ScoreTrendChart from "@/components/ScoreTrendChart";
import RiskHeatmap from "@/components/RiskHeatmap";
import CategoryBreakdown from "@/components/CategoryBreakdown";
import ActivityTable from "@/components/ActivityTable";
import { company, kpis, risks, riskLevel } from "@/lib/demo-data";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function Overview() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Security overview</h1>
          <p className="mt-1 text-sm text-slate-400">
            {company.name} · {company.industry} · {company.employees} employees · Last assessment{" "}
            {company.lastAssessment}
          </p>
        </div>
        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs text-amber-300">
          Demo data — fictional company
        </span>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Security score" value={`${kpis.securityScore}/100`} sub={kpis.scoreLabel} icon={ShieldCheck} tone="cyan" />
        <KpiCard label="Annual financial exposure" value={usd.format(kpis.annualExposure)} sub="Estimated annual loss" icon={DollarSign} tone="amber" />
        <KpiCard label="Critical risks" value={String(risks.filter((r) => riskLevel(r.likelihood, r.impact) === "Critical").length)} sub="Likelihood × impact ≥ 15" icon={AlertTriangle} tone="red" />
        <KpiCard
          label="Controls implemented"
          value={`${kpis.controlsImplemented}/${kpis.controlsTotal}`}
          sub={`${Math.round((kpis.controlsImplemented / kpis.controlsTotal) * 100)}% coverage`}
          icon={ListChecks}
          tone="emerald"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <h2 className="font-medium text-white">Security score trend</h2>
          <p className="mb-4 text-xs text-slate-500">Last 6 months</p>
          <ScoreTrendChart />
        </div>
        <div className="card p-5">
          <h2 className="font-medium text-white">Risk exposure by category</h2>
          <p className="mb-4 text-xs text-slate-500">Higher = more exposed</p>
          <CategoryBreakdown />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-medium text-white">Risk heatmap</h2>
        <p className="mb-4 text-xs text-slate-500">5 × 5 likelihood vs. impact</p>
        <RiskHeatmap />
      </section>

      <section className="card p-5">
        <h2 className="mb-4 font-medium text-white">Recent security activity</h2>
        <ActivityTable />
      </section>
    </div>
  );
}
