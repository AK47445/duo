"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Info, TrendingDown, DollarSign, AlertTriangle, PiggyBank } from "lucide-react";
import { demoAnswers, type Answers } from "@/lib/assessment";
import {
  defaultProfile,
  expectedLosses,
  fixRois,
  lossAfterFixes,
  threatModels,
  type CompanyProfile,
} from "@/lib/financial";
import { PROFILE_KEY, readJson, readSavedAnswers } from "@/lib/storage";
import KpiCard from "@/components/KpiCard";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const pct = (n: number) => `${Math.round(n * 100)}%`;
/** Risk reduced per $1 spent, e.g. "12.4×". Easier to read than a 1,140% ROI. */
const multiple = (reduction: number, cost: number) => {
  if (!cost) return "—";
  const m = reduction / cost;
  return `${m >= 10 ? Math.round(m) : m.toFixed(1)}×`;
};

const fields: { key: keyof CompanyProfile; label: string; prefix?: string; step: number }[] = [
  { key: "annualRevenue", label: "Annual revenue", prefix: "$", step: 1_000_000 },
  { key: "employees", label: "Employees", step: 10 },
  { key: "sensitiveRecords", label: "Sensitive records held", step: 10_000 },
];

export default function FinancialCalculator() {
  const [loaded, setLoaded] = useState(false);
  const [answers, setAnswers] = useState<Answers>(demoAnswers);
  const [usingDemo, setUsingDemo] = useState(true);
  const [profile, setProfile] = useState<CompanyProfile>(defaultProfile);
  const [selected, setSelected] = useState<string[] | null>(null); // null = default (top 5 worth doing)

  useEffect(() => {
    const saved = readSavedAnswers();
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage
      setAnswers(saved);
      setUsingDemo(false);
    }
    const p = readJson<CompanyProfile>(PROFILE_KEY);
    if (p) setProfile({ ...defaultProfile, ...p });
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile, loaded]);

  const losses = useMemo(() => expectedLosses(answers, profile), [answers, profile]);
  const rois = useMemo(() => fixRois(answers, profile), [answers, profile]);

  const defaultPlan = useMemo(() => rois.filter((r) => r.netBenefit > 0).slice(0, 5).map((r) => r.id), [rois]);
  const plan = selected ?? defaultPlan;
  const planCost = rois.filter((r) => plan.includes(r.id)).reduce((s, r) => s + r.cost, 0);
  const afterPlan = useMemo(() => lossAfterFixes(answers, profile, plan), [answers, profile, plan]);
  const planReduction = losses.total - afterPlan;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const cur = prev ?? defaultPlan;
      return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    });

  const setField = (key: keyof CompanyProfile, value: string) => {
    const n = Math.max(0, Number(value) || 0);
    setProfile((p) => ({ ...p, [key]: n }));
  };

  if (!loaded) return <div className="card h-96 animate-pulse" />;

  const maxAle = Math.max(...losses.rows.map((r) => r.ale), 1);
  const top = losses.rows[0];

  return (
    <div className="space-y-6">
      {usingDemo ? (
        <p className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
          <Info className="h-4 w-4 shrink-0" />
          Using demo assessment answers.
          <Link href="/assessment" className="underline underline-offset-2 hover:text-amber-100">
            Take the assessment
          </Link>
          to use your own.
        </p>
      ) : (
        <p className="flex flex-wrap items-center gap-2 rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-4 py-2.5 text-sm text-cyan-200">
          <Info className="h-4 w-4 shrink-0" />
          Based on your saved risk assessment.
          <Link href="/assessment" className="underline underline-offset-2">
            Edit answers
          </Link>
        </p>
      )}

      {/* Company profile */}
      <div className="card p-5">
        <h2 className="font-medium text-white">Company profile</h2>
        <p className="mb-4 text-xs text-slate-500">Change these to see how the numbers scale</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {fields.map((f) => (
            <label key={f.key} className="block">
              <span className="text-sm text-slate-400">{f.label}</span>
              <div className="mt-1.5 flex items-center rounded-lg border border-white/10 bg-white/[0.03] focus-within:border-cyan-400">
                {f.prefix && <span className="pl-3 text-slate-500">{f.prefix}</span>}
                <input
                  type="number"
                  min={0}
                  step={f.step}
                  value={profile[f.key]}
                  onChange={(e) => setField(f.key, e.target.value)}
                  className="w-full bg-transparent px-3 py-2 text-white tabular-nums outline-none"
                />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Expected annual loss" value={compact.format(losses.total)} sub="Across all 5 threats" icon={DollarSign} tone="amber" />
        <KpiCard label="Biggest financial risk" value={top.threat} sub={`${compact.format(top.ale)} per year`} icon={AlertTriangle} tone="red" />
        <KpiCard
          label="After selected fixes"
          value={compact.format(afterPlan)}
          sub={`${losses.total ? pct(planReduction / losses.total) : "0%"} lower expected loss`}
          icon={TrendingDown}
          tone="emerald"
        />
        <KpiCard
          label="Return on fixes"
          value={multiple(planReduction, planCost)}
          sub={`${compact.format(planCost)}/yr spend → ${compact.format(planReduction)}/yr less risk`}
          icon={PiggyBank}
          tone="cyan"
        />
      </section>

      {/* Loss by threat */}
      <div className="card p-5">
        <h2 className="font-medium text-white">Expected annual loss by threat</h2>
        <p className="mb-5 text-xs text-slate-500">Likelihood per year × cost per incident</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-3 font-medium">Threat</th>
                <th className="pb-3 pr-4 text-right font-medium whitespace-nowrap">Exposure</th>
                <th className="pb-3 pr-4 text-right font-medium whitespace-nowrap">Likelihood / yr</th>
                <th className="pb-3 pr-4 text-right font-medium whitespace-nowrap">Cost per incident</th>
                <th className="w-[30%] pb-3 pl-6 font-medium whitespace-nowrap">Expected annual loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {losses.rows.map((r) => (
                <tr key={r.threat}>
                  <td className="py-3 pr-4">
                    <p className="text-slate-200">{r.threat}</p>
                    <p className="text-xs text-slate-500">{threatModels[r.threat].explain}</p>
                  </td>
                  <td className="py-3 pr-4 text-right text-slate-400 tabular-nums">{r.exposure}/100</td>
                  <td className="py-3 pr-4 text-right text-slate-300 tabular-nums">{pct(r.likelihood)}</td>
                  <td className="py-3 pr-4 text-right text-slate-300 tabular-nums">{usd.format(r.impact)}</td>
                  <td className="py-3 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="h-2 flex-1 rounded-full bg-white/5">
                        <div className="h-2 rounded-full bg-amber-500" style={{ width: `${(r.ale / maxAle) * 100}%` }} />
                      </div>
                      <span className="w-20 text-right font-medium text-white tabular-nums">{compact.format(r.ale)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fix ROI */}
      <div className="card p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-medium text-white">Security investment plan</h2>
            <p className="text-xs text-slate-500">
              Tick fixes to add them to the plan. Ranked by net benefit (risk reduced minus yearly cost).
            </p>
          </div>
          {selected && (
            <button onClick={() => setSelected(null)} className="text-xs text-slate-400 hover:text-slate-200">
              Reset to recommended
            </button>
          )}
        </div>
        {rois.length === 0 ? (
          <p className="mt-4 text-sm text-emerald-300">Every control is already in place.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-8 pb-3" />
                  <th className="pb-3 font-medium">Fix</th>
                  <th className="pb-3 pr-4 text-right font-medium whitespace-nowrap">Yearly cost</th>
                  <th className="pb-3 pr-4 text-right font-medium whitespace-nowrap">Risk reduced</th>
                  <th className="pb-3 pr-4 text-right font-medium whitespace-nowrap">Net benefit</th>
                  <th className="pb-3 text-right font-medium whitespace-nowrap" title="Risk reduced per $1 spent">
                    Return
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rois.slice(0, 10).map((r) => {
                  const on = plan.includes(r.id);
                  return (
                    <tr key={r.id} className={on ? "bg-cyan-400/[0.04]" : ""}>
                      <td className="py-3 pl-1">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => toggle(r.id)}
                          className="h-4 w-4 accent-cyan-400"
                          aria-label={`Include: ${r.fix}`}
                        />
                      </td>
                      <td className="max-w-md py-3 pr-4 text-slate-200">{r.fix}</td>
                      <td className="py-3 pr-4 text-right text-slate-400 tabular-nums">{usd.format(r.cost)}</td>
                      <td className="py-3 pr-4 text-right text-slate-300 tabular-nums">{usd.format(r.riskReduction)}</td>
                      <td
                        className={`py-3 pr-4 text-right font-medium tabular-nums ${
                          r.netBenefit >= 0 ? "text-emerald-300" : "text-red-300"
                        }`}
                      >
                        {usd.format(r.netBenefit)}
                      </td>
                      <td className="py-3 text-right text-slate-300 tabular-nums">{multiple(r.riskReduction, r.cost)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-slate-500">
          Fixes overlap (several reduce the same threat), so the plan total is recalculated together rather than
          added up row by row.
        </p>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        Illustrative model. Likelihoods and costs are planning assumptions set in <code>lib/financial.ts</code>, not
        industry statistics or a quote. Use them to compare options, not as a forecast.
      </p>
    </div>
  );
}
