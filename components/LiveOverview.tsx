"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, ArrowRight, DollarSign, Info, ListChecks, ShieldCheck } from "lucide-react";
import KpiCard from "@/components/KpiCard";
import ScoreTrendChart, { type TrendPoint } from "@/components/ScoreTrendChart";
import CategoryBreakdown from "@/components/CategoryBreakdown";
import { allQuestions, scoreAssessment } from "@/lib/assessment";
import { expectedLosses, fixRois } from "@/lib/financial";
import { scoreTrend } from "@/lib/demo-data";
import { useSavedData } from "@/lib/useSavedData";

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const ratingText = { Low: "Low risk", Moderate: "Moderate risk", High: "High risk", Critical: "Critical risk" };

function shortDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Demo months shifted so they lead into today's score instead of jumping to it. */
function demoTrend(now: number): TrendPoint[] {
  const last = scoreTrend[scoreTrend.length - 1].score;
  const months = scoreTrend.slice(0, -1).map((p) => ({
    label: p.month,
    score: Math.max(0, Math.min(100, p.score + now - last)),
  }));
  return [...months, { label: "Now", score: now }];
}

export default function LiveOverview() {
  const { loaded, answers, usingDemo, profile, history } = useSavedData();

  const result = useMemo(() => scoreAssessment(answers), [answers]);
  const losses = useMemo(() => expectedLosses(answers, profile), [answers, profile]);
  const topFixes = useMemo(() => fixRois(answers, profile).slice(0, 3), [answers, profile]);

  if (!loaded) return <div className="card h-96 animate-pulse" />;

  const implemented = allQuestions.filter((q) => answers[q.id] === "yes").length;
  const criticalGaps = allQuestions.filter((q) => q.weight === 3 && answers[q.id] !== "yes").length;

  // Real history once the user has completed assessments; otherwise the demo trend.
  const realTrend = !usingDemo && history.length > 0;
  const trend: TrendPoint[] = realTrend
    ? history.map((p) => ({ label: shortDate(p.date), score: p.score }))
    : demoTrend(result.score);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Security overview</h1>
          <p className="mt-1 text-sm text-muted">
            {profile.name} · {profile.employees.toLocaleString("en-US")} employees ·{" "}
            {compact.format(profile.annualRevenue)} revenue
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => window.dispatchEvent(new Event("breachmeter:tour"))}
            className="rounded-full border border-line px-3 py-1 text-muted hover:border-ink hover:text-ink"
          >
            Take the tour
          </button>
        {usingDemo ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href="/assessment"
              className="flex items-center gap-1.5 rounded-full border border-amber-600/25 bg-amber-400/10 px-3 py-1 text-amber-700 hover:bg-amber-400/15"
            >
              <Info className="h-3.5 w-3.5" /> Showing demo answers. Take the assessment
            </Link>
            <Link href="/settings#examples" className="rounded-full border border-line px-3 py-1 text-muted hover:border-ink hover:text-ink">
              or try an example company
            </Link>
          </div>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live from your assessment
          </span>
        )}
        </div>
      </header>

      <section data-tour="kpis" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Security score"
          value={`${result.score}/100`}
          sub={ratingText[result.rating]}
          icon={ShieldCheck}
          tone="neutral"
        />
        <KpiCard
          label="Annual financial exposure"
          value={compact.format(losses.total)}
          sub="Expected annual loss"
          icon={DollarSign}
          tone="warn"
        />
        <KpiCard
          label="Critical gaps"
          value={String(criticalGaps)}
          sub="Critical controls missing or partial"
          icon={AlertTriangle}
          tone="bad"
        />
        <KpiCard
          label="Controls implemented"
          value={`${implemented}/${allQuestions.length}`}
          sub={`${Math.round((implemented / allQuestions.length) * 100)}% fully in place`}
          icon={ListChecks}
          tone="good"
        />
      </section>

      <section data-tour="threats" className="grid gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <h2 className="section-title">Security score trend</h2>
          <p className="mb-4 text-xs text-faint">
            {realTrend
              ? history.length > 1
                ? "One point per day you completed the assessment"
                : "Retake the assessment after making changes to build a trend"
              : "Earlier months are demo data; “Now” is the current score"}
          </p>
          <ScoreTrendChart data={trend} />
        </div>
        <div className="card p-5">
          <h2 className="section-title">Threat exposure</h2>
          <p className="mb-4 text-xs text-faint">Higher = more exposed</p>
          <CategoryBreakdown items={result.threatExposure.map((t) => ({ name: t.threat, score: t.exposure }))} />
        </div>
      </section>

      <section data-tour="fixes" className="card p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="section-title">Best next fixes</h2>
            <p className="text-xs text-faint">Biggest drop in expected loss for the money</p>
          </div>
          <Link href="/financial" className="flex items-center gap-1 text-sm text-ink hover:underline">
            Full investment plan <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {topFixes.length === 0 ? (
          <p className="mt-4 text-sm text-emerald-700">Every control is in place.</p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {topFixes.map((f, i) => (
              <div key={f.id} className="rounded-lg border border-line bg-paper p-4">
                <p className="text-xs text-faint">#{i + 1}</p>
                <p className="mt-1 text-sm text-ink">{f.fix}</p>
                <p className="mt-3 text-xs text-muted">
                  <span className="font-medium text-emerald-700">−{compact.format(f.riskReduction)}/yr</span> risk for{" "}
                  {compact.format(f.cost)}/yr
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
