"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Info } from "lucide-react";
import { allQuestions, scoreAssessment } from "@/lib/assessment";
import { expectedLosses, fixRois } from "@/lib/financial";
import { assessCompliance } from "@/lib/compliance";
import { isActive, useRegister } from "@/lib/register";
import { company, riskLevel } from "@/lib/demo-data";
import { useSavedData } from "@/lib/useSavedData";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const sectionList = [
  { id: "summary", label: "Executive summary" },
  { id: "exposure", label: "Financial exposure" },
  { id: "fixes", label: "Recommended fixes" },
  { id: "register", label: "Risk register" },
  { id: "compliance", label: "Compliance readiness" },
  { id: "method", label: "Method and limits" },
] as const;
type SectionId = (typeof sectionList)[number]["id"];

const levelText: Record<string, string> = {
  Critical: "text-accent",
  High: "text-[#c25a2c]",
  Medium: "text-amber-700",
  Low: "text-emerald-700",
};

function multiple(reduction: number, cost: number) {
  if (!cost) return "—";
  const m = reduction / cost;
  return `${m >= 10 ? Math.round(m) : m.toFixed(1)}×`;
}

export default function ReportView() {
  const { loaded, answers, usingDemo, profile } = useSavedData();
  const register = useRegister();
  const [include, setInclude] = useState<Record<SectionId, boolean>>({
    summary: true,
    exposure: true,
    fixes: true,
    register: true,
    compliance: true,
    method: true,
  });

  const result = useMemo(() => scoreAssessment(answers), [answers]);
  const losses = useMemo(() => expectedLosses(answers, profile), [answers, profile]);
  const fixes = useMemo(() => fixRois(answers, profile).slice(0, 6), [answers, profile]);
  const compliance = useMemo(() => assessCompliance(answers), [answers]);

  if (!loaded || !register.loaded) return <div className="card h-[600px] animate-pulse" />;

  const today = new Date();
  const dateLabel = today.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const implemented = allQuestions.filter((q) => answers[q.id] === "yes").length;
  const criticalGaps = allQuestions.filter((q) => q.weight === 3 && answers[q.id] !== "yes").length;
  const activeRisks = register.risks
    .filter(isActive)
    .sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact);
  const criticalRisks = activeRisks.filter((r) => riskLevel(r.likelihood, r.impact) === "Critical").length;
  const topThreat = losses.rows[0];
  const weakestDomain = [...result.domainScores].sort((a, b) => a.score - b.score)[0];
  const top3Reduction = fixes.slice(0, 3).reduce((s, f) => s + f.riskReduction, 0);
  const top3Cost = fixes.slice(0, 3).reduce((s, f) => s + f.cost, 0);

  function downloadPdf() {
    // The browser uses the page title as the suggested PDF file name.
    const previous = document.title;
    document.title = `RiskLens report - ${company.name} - ${today.toLocaleDateString("en-CA")}`;
    window.addEventListener("afterprint", () => (document.title = previous), { once: true });
    window.print();
  }

  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <div className="space-y-6">
      {/* Controls: never printed */}
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div className="card flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <span className="eyebrow">Include</span>
          {sectionList.map((s) => (
            <label key={s.id} className="flex cursor-pointer items-center gap-1.5 text-sm text-ink-2">
              <input
                type="checkbox"
                className="h-3.5 w-3.5 accent-[#161615]"
                checked={include[s.id]}
                onChange={(e) => setInclude((p) => ({ ...p, [s.id]: e.target.checked }))}
              />
              {s.label}
            </label>
          ))}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <button
            onClick={downloadPdf}
            className="flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink-2"
          >
            <Download className="h-4 w-4" /> Download PDF
          </button>
          <p className="text-xs text-faint">Pick “Save as PDF” as the printer</p>
        </div>
      </div>

      {usingDemo && (
        <p className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-600/25 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-900 print:hidden">
          <Info className="h-4 w-4" /> This report uses demo answers.
          <Link href="/assessment" className="underline">
            Take the assessment
          </Link>
          for a report on your own company.
        </p>
      )}

      {/* The report itself */}
      <article className="report mx-auto max-w-[860px] rounded-lg border border-line bg-surface px-10 py-12 text-ink-2 print:max-w-none print:rounded-none print:border-0 print:p-0">
        <header className="border-b-2 border-ink pb-6">
          <div className="flex items-baseline justify-between text-xs text-muted">
            <span className="font-display text-sm font-bold tracking-[-0.02em] text-ink">RiskLens AI</span>
            <span>{dateLabel}</span>
          </div>
          <p className="eyebrow mt-10">Cyber risk report</p>
          <h2 className="mt-2 font-display text-[2.75rem] leading-[1.02] font-bold tracking-[-0.035em] text-ink">
            {company.name}
          </h2>
          <p className="mt-3 text-sm text-muted">
            {profile.employees.toLocaleString("en-US")} employees · {compact.format(profile.annualRevenue)} revenue ·{" "}
            {profile.sensitiveRecords.toLocaleString("en-US")} sensitive records ·{" "}
            {usingDemo ? "based on demo answers" : `based on ${result.answered} of ${result.total} assessment answers`}
          </p>
        </header>

        {include.summary && (
          <section className="report-section">
            <SectionHead n={num()} title="Executive summary" />
            <div className="grid grid-cols-4 border-y border-line">
              <Stat label="Security score" value={`${result.score}`} sub={`of 100 · ${result.rating} risk`} />
              <Stat label="Expected annual loss" value={compact.format(losses.total)} sub="across 5 threats" accent />
              <Stat label="Critical gaps" value={String(criticalGaps)} sub="critical controls not fully in place" />
              <Stat
                label="Controls in place"
                value={`${implemented}/${allQuestions.length}`}
                sub={`${Math.round((implemented / allQuestions.length) * 100)}% fully implemented`}
              />
            </div>
            <div className="mt-5 space-y-3 text-[14px] leading-relaxed">
              <p>
                {company.name} scores <strong className="text-ink">{result.score}/100</strong>, which RiskLens rates as{" "}
                <strong className="text-ink">{result.rating.toLowerCase()} risk</strong>. The weakest area is{" "}
                {weakestDomain.name.toLowerCase()} at {weakestDomain.score}/100. Based on the current controls, expected
                losses from cyber incidents are about <strong className="text-ink">{money.format(losses.total)}</strong>{" "}
                per year.
              </p>
              {topThreat && (
                <p>
                  The largest single exposure is <strong className="text-ink">{topThreat.threat.toLowerCase()}</strong>,
                  with {/^(8|11|18)/.test(String(Math.round(topThreat.likelihood * 100))) ? "an" : "a"}{" "}
                  {Math.round(topThreat.likelihood * 100)}% yearly chance of an incident costing around{" "}
                  {compact.format(topThreat.impact)}, or {compact.format(topThreat.ale)} a year in expected loss.
                </p>
              )}
              {fixes.length > 0 && (
                <p>
                  The three fixes below would cut expected loss by about{" "}
                  <strong className="text-ink">{compact.format(top3Reduction)} a year</strong> for roughly{" "}
                  {compact.format(top3Cost)} a year in spend. The risk register holds {activeRisks.length} active{" "}
                  {activeRisks.length === 1 ? "risk" : "risks"}, {criticalRisks} of them critical.
                </p>
              )}
            </div>
          </section>
        )}

        {include.exposure && (
          <section className="report-section">
            <SectionHead n={num()} title="Financial exposure" note="Expected annual loss = yearly likelihood × cost per incident" />
            <table className="report-table">
              <thead>
                <tr>
                  <th>Threat</th>
                  <th className="text-right">Exposure</th>
                  <th className="text-right">Likelihood / yr</th>
                  <th className="text-right">Cost per incident</th>
                  <th className="text-right">Expected loss / yr</th>
                </tr>
              </thead>
              <tbody>
                {losses.rows.map((r) => (
                  <tr key={r.threat}>
                    <td className="text-ink">{r.threat}</td>
                    <td className="text-right">{r.exposure}/100</td>
                    <td className="text-right">{Math.round(r.likelihood * 100)}%</td>
                    <td className="text-right">{money.format(r.impact)}</td>
                    <td className="text-right font-medium text-ink">{money.format(r.ale)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="text-ink">
                    Total
                  </td>
                  <td className="text-right font-display text-base font-bold text-ink">{money.format(losses.total)}</td>
                </tr>
              </tfoot>
            </table>
          </section>
        )}

        {include.fixes && (
          <section className="report-section">
            <SectionHead n={num()} title="Recommended fixes" note="Ranked by risk removed minus cost" />
            {fixes.length === 0 ? (
              <p className="text-sm">Every assessed control is fully in place.</p>
            ) : (
              <ol className="divide-y divide-line border-y border-line">
                {fixes.map((f, i) => (
                  <li key={f.id} className="grid grid-cols-[2rem_1fr_auto] gap-4 py-3 text-[13.5px]">
                    <span className="font-display font-bold text-faint">{i + 1}</span>
                    <div>
                      <p className="text-ink">{f.fix}</p>
                      <p className="mt-0.5 text-xs text-muted">{f.text}</p>
                    </div>
                    <div className="text-right text-xs whitespace-nowrap text-muted">
                      <p>
                        <span className="font-medium text-emerald-700">−{compact.format(f.riskReduction)}</span>/yr risk
                      </p>
                      <p>
                        {compact.format(f.cost)}/yr · {multiple(f.riskReduction, f.cost)} return
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {include.register && (
          <section className="report-section">
            <SectionHead n={num()} title="Risk register" note={`${activeRisks.length} active risks, highest first`} />
            {activeRisks.length === 0 ? (
              <p className="text-sm">No open or in-progress risks.</p>
            ) : (
              <table className="report-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Risk</th>
                    <th className="text-right">L × I</th>
                    <th>Level</th>
                    <th>Owner</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRisks.map((r) => {
                    const level = riskLevel(r.likelihood, r.impact);
                    return (
                      <tr key={r.id}>
                        <td className="whitespace-nowrap text-faint">{r.id}</td>
                        <td className="text-ink">{r.title}</td>
                        <td className="text-right whitespace-nowrap">
                          {r.likelihood} × {r.impact}
                        </td>
                        <td className={`font-medium ${levelText[level]}`}>{level}</td>
                        <td>{r.owner || "—"}</td>
                        <td className="whitespace-nowrap">{r.status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        )}

        {include.compliance && (
          <section className="report-section">
            <SectionHead n={num()} title="Compliance readiness" note="Estimated from the assessment, not an audit" />
            <div className="grid grid-cols-3 border-y border-line">
              {compliance.map((c) => (
                <div key={c.framework.id} className="border-line px-4 py-4 first:pl-0 [&+&]:border-l">
                  <p className="eyebrow">{c.framework.name}</p>
                  <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink tabular-nums">
                    {c.readiness}%
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {c.met} met · {c.partial} partial · {c.gaps} gaps
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-5 mb-2 text-xs font-medium text-ink">Biggest gaps</p>
            <ul className="space-y-1.5 text-[13px]">
              {compliance.flatMap((c) =>
                c.requirements
                  .filter((r) => r.status === "Gap")
                  .slice(0, 3)
                  .map((r) => (
                    <li key={`${c.framework.id}-${r.id}`} className="flex gap-3">
                      <span className="w-20 shrink-0 text-faint">{c.framework.short}</span>
                      <span className="w-16 shrink-0 font-mono text-xs leading-5 text-muted">{r.id}</span>
                      <span className="text-ink">{r.name}</span>
                    </li>
                  ))
              )}
              {compliance.every((c) => c.gaps === 0) && <li className="text-muted">No requirement is a full gap.</li>}
            </ul>
          </section>
        )}

        {include.method && (
          <section className="report-section">
            <SectionHead n={num()} title="Method and limits" />
            <div className="space-y-2 text-[12.5px] leading-relaxed text-muted">
              <p>
                The security score weights {allQuestions.length} control questions by how critical each control is. A
                control counts fully when in place, half when partial, and not at all when missing or unsure.
              </p>
              <p>
                Expected annual loss multiplies a yearly incident likelihood, which rises with exposure, by a cost per
                incident scaled to the company profile. Figures are planning estimates, not predictions or quotes.
              </p>
              <p>
                Compliance readiness maps answers to a subset of NIST CSF 2.0, ISO 27001 and SOC 2 requirements. It is
                not an audit or certification. Full compliance needs documented policies, evidence and, for ISO 27001
                and SOC 2, an independent auditor.
              </p>
            </div>
          </section>
        )}

        <footer className="mt-12 flex justify-between border-t border-line pt-4 text-[11px] text-faint">
          <span>Generated by RiskLens AI</span>
          <span>{dateLabel}</span>
        </footer>
      </article>
    </div>
  );
}

function SectionHead({ n, title, note }: { n: string; title: string; note?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h3 className="flex items-baseline gap-3 font-display text-xl font-bold tracking-[-0.02em] text-ink">
        <span className="text-sm font-semibold text-accent tabular-nums">{n}</span>
        {title}
      </h3>
      {note && <p className="text-xs text-faint">{note}</p>}
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className="border-line px-4 py-4 first:pl-0 [&+&]:border-l">
      <p className="eyebrow">{label}</p>
      <p
        className={`mt-2 font-display text-3xl leading-none font-bold tracking-[-0.03em] tabular-nums ${
          accent ? "text-accent" : "text-ink"
        }`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs text-muted">{sub}</p>
    </div>
  );
}
