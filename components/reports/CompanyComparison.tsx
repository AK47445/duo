"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getSupabase } from "@/lib/supabase";
import { pullWorkspace } from "@/lib/companyWorkspaces";
import { allQuestions, ratingFor, scoreAssessment, type Answers } from "@/lib/assessment";
import { defaultProfile, expectedLosses, type CompanyProfile } from "@/lib/financial";
import { ASSESSMENT_KEY, PROFILE_KEY } from "@/lib/storage";
import { REGISTER_KEY } from "@/lib/register";

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const ratingColor: Record<string, string> = {
  Low: "text-emerald-700",
  Moderate: "text-amber-700",
  High: "text-accent",
  Critical: "text-accent",
};

type Row = {
  id: string;
  name: string;
  score: number;
  rating: string;
  exposure: number;
  implemented: number;
  openRisks: number;
};

function summarize(id: string, name: string, snap: Record<string, unknown>): Row {
  const answers = ((snap[ASSESSMENT_KEY] as { answers?: Answers } | undefined)?.answers ?? {}) as Answers;
  const profile: CompanyProfile = { ...defaultProfile, ...(snap[PROFILE_KEY] as Partial<CompanyProfile> | undefined), name };
  const result = scoreAssessment(answers);
  const exposure = expectedLosses(answers, profile).total;
  const implemented = allQuestions.filter((q) => answers[q.id] === "yes").length;
  const register = (snap[REGISTER_KEY] as { status?: string }[] | undefined) ?? [];
  const openRisks = register.filter((r) => r.status === "Open" || r.status === "In progress").length;
  return { id, name, score: result.score, rating: ratingFor(result.score), exposure, implemented, openRisks };
}

/**
 * For an account with several companies: every company's headline numbers, side by side, so a
 * consultant doesn't have to switch into each one just to see where it stands. The full report
 * below stays scoped to whichever company is active.
 */
export default function CompanyComparison() {
  const { workspaces, activeWorkspaceId, switchWorkspace } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[] | null>(null);

  useEffect(() => {
    if (workspaces.length <= 1) return;
    const db = getSupabase();
    if (!db) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a fresh fetch is starting, for the new workspace count
    setRows(null);
    setError(null);
    Promise.all(
      workspaces.map(async (w) => {
        const snap = (await pullWorkspace(db, w.id)) ?? {};
        return summarize(w.id, w.name, snap as Record<string, unknown>);
      })
    )
      .then((results) => {
        if (!cancelled) setRows(results);
      })
      .catch((e) => {
        if (!cancelled) setError((e as Error).message);
      });
    return () => {
      cancelled = true;
    };
    // workspaces.length, not the array, so adding/removing a company re-fetches without looping on identity churn
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaces.length]);

  const shown = useMemo(() => {
    if (!rows) return null;
    const ids = selected ?? rows.map((r) => r.id);
    return rows.filter((r) => ids.includes(r.id));
  }, [rows, selected]);

  if (workspaces.length <= 1) return null;

  return (
    <section className="card p-6 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-title">Compare your companies</h2>
          <p className="mt-1 text-sm text-muted">Every company&apos;s headline numbers, side by side.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <button onClick={() => setSelected(null)} className="text-ink underline-offset-2 hover:underline">
            Select all
          </button>
          <button onClick={() => setSelected([activeWorkspaceId ?? ""])} className="text-ink underline-offset-2 hover:underline">
            Just the active one
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {workspaces.map((w) => {
          const checked = (selected ?? rows?.map((r) => r.id) ?? workspaces.map((x) => x.id)).includes(w.id);
          return (
            <label
              key={w.id}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-ink-2"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => {
                  const base = selected ?? workspaces.map((x) => x.id);
                  setSelected(e.target.checked ? [...base, w.id] : base.filter((id) => id !== w.id));
                }}
                className="h-3.5 w-3.5"
              />
              {w.name}
            </label>
          );
        })}
      </div>

      {error ? (
        <p className="mt-4 text-sm text-accent">Couldn&apos;t load every company: {error}</p>
      ) : !shown ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted">
          <RefreshCw className="h-4 w-4 animate-spin" /> Loading each company&apos;s numbers…
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs tracking-wide text-faint uppercase">
                <th className="py-2 pr-4 font-medium">Company</th>
                <th className="py-2 pr-4 font-medium">Score</th>
                <th className="py-2 pr-4 font-medium">Annual exposure</th>
                <th className="py-2 pr-4 font-medium">Controls</th>
                <th className="py-2 pr-4 font-medium">Open risks</th>
                <th className="py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0">
                  <td className="py-2.5 pr-4 text-ink">{r.name}</td>
                  <td className={`py-2.5 pr-4 font-medium tabular-nums ${ratingColor[r.rating]}`}>
                    {r.score}/100 · {r.rating}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">{compact.format(r.exposure)}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{r.implemented}/{allQuestions.length}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{r.openRisks}</td>
                  <td className="py-2.5 text-right">
                    {r.id === activeWorkspaceId ? (
                      <span className="text-xs text-faint">Showing below</span>
                    ) : (
                      <button
                        onClick={() => switchWorkspace(r.id)}
                        className="text-xs text-ink underline-offset-2 hover:underline"
                      >
                        View full report
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
