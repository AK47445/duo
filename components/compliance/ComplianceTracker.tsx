"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { ChevronDown, Info, ShieldAlert } from "lucide-react";
import { answerOptions } from "@/lib/assessment";
import { assessCompliance, type FrameworkId, type ReqStatus } from "@/lib/compliance";
import { useSavedData } from "@/lib/useSavedData";

const statusStyle: Record<ReqStatus, string> = {
  Met: "bg-emerald-500/15 text-emerald-300",
  Partial: "bg-amber-500/15 text-amber-300",
  Gap: "bg-red-500/15 text-red-300",
};

const answerStyle: Record<string, string> = {
  yes: "text-emerald-300",
  partial: "text-amber-300",
  no: "text-red-300",
  unsure: "text-slate-400",
};

function ringColor(p: number) {
  if (p >= 80) return "#10b981";
  if (p >= 60) return "#eab308";
  if (p >= 40) return "#f97316";
  return "#ef4444";
}

function Ring({ value }: { value: number }) {
  const c = 2 * Math.PI * 30;
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 72 72" className="h-20 w-20 -rotate-90">
        <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
        <circle
          cx="36"
          cy="36"
          r="30"
          fill="none"
          stroke={ringColor(value)}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold text-white tabular-nums">
        {value}%
      </span>
    </div>
  );
}

export default function ComplianceTracker() {
  const { loaded, answers, usingDemo } = useSavedData();
  const results = useMemo(() => assessCompliance(answers), [answers]);
  const [active, setActive] = useState<FrameworkId>("nist");
  const [statusFilter, setStatusFilter] = useState<"All" | ReqStatus>("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!loaded) return <div className="card h-96 animate-pulse" />;

  const current = results.find((r) => r.framework.id === active)!;
  const rows = current.requirements.filter((r) => statusFilter === "All" || r.status === statusFilter);

  return (
    <div className="space-y-6">
      {usingDemo && (
        <p className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
          <Info className="h-4 w-4 shrink-0" />
          Using demo assessment answers.
          <Link href="/assessment" className="underline underline-offset-2 hover:text-amber-100">
            Take the assessment
          </Link>
          to see your own readiness.
        </p>
      )}

      {/* Framework cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {results.map((r) => {
          const selected = r.framework.id === active;
          return (
            <button
              key={r.framework.id}
              onClick={() => {
                setActive(r.framework.id);
                setExpanded(null);
              }}
              className={`card flex items-center gap-4 p-5 text-left transition ${
                selected ? "ring-2 ring-cyan-400/60" : "hover:border-white/20"
              }`}
            >
              <Ring value={r.readiness} />
              <div className="min-w-0">
                <p className="font-medium text-white">{r.framework.short}</p>
                <p className="text-xs text-slate-500">Readiness on tested requirements</p>
                <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  <span className="text-emerald-300">{r.met} met</span>
                  <span className="text-amber-300">{r.partial} partial</span>
                  <span className="text-red-300">{r.gaps} gaps</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Requirements table */}
      <div className="card p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-medium text-white">{current.framework.name}</h2>
            <p className="mt-0.5 max-w-2xl text-xs text-slate-500">
              {current.framework.description} Showing the {current.requirements.length} requirements this assessment
              tests.
            </p>
          </div>
          <div className="flex gap-1 rounded-lg border border-white/10 p-1 text-xs">
            {(["All", "Gap", "Partial", "Met"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-md px-2.5 py-1 ${
                  statusFilter === s ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {s === "Gap" ? "Gaps" : s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-3 pr-3 font-medium">ID</th>
                <th className="pb-3 pr-3 font-medium">Requirement</th>
                <th className="w-40 pb-3 pr-3 font-medium">Readiness</th>
                <th className="pb-3 pr-3 font-medium">Status</th>
                <th className="w-8 pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((r) => {
                const key = `${current.framework.id}-${r.id}`;
                const open = expanded === key;
                return (
                  <Fragment key={key}>
                    <tr
                      className="cursor-pointer hover:bg-white/[0.02]"
                      onClick={() => setExpanded(open ? null : key)}
                    >
                      <td className="py-3 pr-3 font-mono text-xs whitespace-nowrap text-cyan-400">{r.id}</td>
                      <td className="py-3 pr-3">
                        <p className="text-slate-200">{r.name}</p>
                        <p className="text-xs text-slate-500">{r.group}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-white/5">
                            <div
                              className="h-1.5 rounded-full"
                              style={{ width: `${r.readiness}%`, background: ringColor(r.readiness) }}
                            />
                          </div>
                          <span className="w-9 text-right text-xs text-slate-400 tabular-nums">{r.readiness}%</span>
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs ${statusStyle[r.status]}`}>{r.status}</span>
                      </td>
                      <td className="py-3 text-slate-500">
                        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
                      </td>
                    </tr>
                    {open && (
                      <tr>
                        <td />
                        <td colSpan={4} className="pb-4">
                          <p className="mb-2 text-xs text-slate-500">Evidence from your assessment</p>
                          <ul className="space-y-2">
                            {r.evidence.map((e) => (
                              <li key={e.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                                <p className="text-slate-300">{e.text}</p>
                                <p className="mt-1 text-xs">
                                  <span className="text-slate-500">Your answer: </span>
                                  <span className={answerStyle[e.answer ?? ""] ?? "text-slate-400"}>
                                    {answerOptions.find((o) => o.value === e.answer)?.label ?? "Unanswered"}
                                  </span>
                                </p>
                                {e.answer !== "yes" && <p className="mt-1.5 text-xs text-slate-400">To close: {e.fix}</p>}
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nothing with this status.</p>}
        </div>
      </div>

      <p className="flex gap-2 text-xs leading-relaxed text-slate-500">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        Readiness estimate only. It is based on your self-assessment answers and covers a subset of each framework, so it
        is not an audit, a certification, or a SOC 2 report. Full compliance requires documented policies, evidence and,
        for ISO 27001 and SOC 2, an independent auditor.
      </p>
    </div>
  );
}
