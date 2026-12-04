"use client";

import { useMemo, useState } from "react";
import { Plus, Download, RotateCcw, Pencil, Trash2, Search } from "lucide-react";
import { riskLevel } from "@/lib/demo-data";
import { draftsFromAssessment, isActive, statuses, useRegister, type RegisterRisk, type RiskStatus } from "@/lib/register";
import { useSavedData } from "@/lib/useSavedData";
import RiskHeatmap from "@/components/RiskHeatmap";
import RiskForm, { emptyDraft } from "./RiskForm";

const levelBadge: Record<string, string> = {
  Critical: "bg-red-500/20 text-red-300",
  High: "bg-orange-500/20 text-orange-300",
  Medium: "bg-yellow-500/15 text-yellow-300",
  Low: "bg-emerald-500/15 text-emerald-300",
};

const statusStyle: Record<RiskStatus, string> = {
  Open: "text-red-300",
  "In progress": "text-amber-300",
  Mitigated: "text-emerald-300",
  Accepted: "text-slate-400",
};

const levelsOrder = ["Critical", "High", "Medium", "Low"] as const;

export default function RiskRegister() {
  const { loaded, risks, addRisks, updateRisk, deleteRisk, resetToSample } = useRegister();
  const { answers, usingDemo } = useSavedData();
  const [editing, setEditing] = useState<RegisterRisk | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Active" | "All" | RiskStatus>("Active");
  const [levelFilter, setLevelFilter] = useState<"All" | (typeof levelsOrder)[number]>("All");
  const [notice, setNotice] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return risks
      .filter((r) =>
        statusFilter === "All" ? true : statusFilter === "Active" ? isActive(r) : r.status === statusFilter
      )
      .filter((r) => levelFilter === "All" || riskLevel(r.likelihood, r.impact) === levelFilter)
      .filter((r) => !q || `${r.id} ${r.title} ${r.owner} ${r.threat}`.toLowerCase().includes(q))
      .sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact);
  }, [risks, query, statusFilter, levelFilter]);

  const active = risks.filter(isActive);
  const counts = levelsOrder.map((l) => ({ l, n: active.filter((r) => riskLevel(r.likelihood, r.impact) === l).length }));

  const importGaps = () => {
    const drafts = draftsFromAssessment(answers, risks);
    addRisks(drafts);
    setNotice(
      drafts.length
        ? `Imported ${drafts.length} risk${drafts.length > 1 ? "s" : ""} from ${usingDemo ? "the demo" : "your"} assessment.`
        : "Every assessment gap is already in the register."
    );
  };

  if (!loaded) return <div className="card h-96 animate-pulse" />;

  return (
    <div className="space-y-6">
      {/* Summary + actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {counts.map(({ l, n }) => (
            <button
              key={l}
              onClick={() => setLevelFilter(levelFilter === l ? "All" : l)}
              className={`rounded-lg px-3 py-1.5 text-sm ${levelBadge[l]} ${levelFilter === l ? "ring-1 ring-current" : ""}`}
            >
              {n} {l}
            </button>
          ))}
          <span className="px-2 py-1.5 text-sm text-slate-500">{active.length} active risks</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              if (confirm("Replace the register with the sample risks? Your changes will be lost.")) resetToSample();
            }}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-500 hover:text-slate-300"
          >
            <RotateCcw className="h-4 w-4" /> Reset to sample
          </button>
          <button
            onClick={importGaps}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:border-white/25"
          >
            <Download className="h-4 w-4" /> Import assessment gaps
          </button>
          <button
            onClick={() => setEditing("new")}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
          >
            <Plus className="h-4 w-4" /> Add risk
          </button>
        </div>
      </div>

      {notice && (
        <p className="flex items-center justify-between rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-4 py-2.5 text-sm text-cyan-200">
          {notice}
          <button onClick={() => setNotice(null)} className="text-cyan-300/70 hover:text-cyan-200">
            Dismiss
          </button>
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_auto]">
        {/* Table */}
        <div className="card min-w-0 p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="flex min-w-48 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 focus-within:border-cyan-400">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search risks, owners, threats…"
                className="w-full bg-transparent py-2 text-sm text-white outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="rounded-lg border border-white/10 bg-[#0d182d] px-3 py-2 text-sm text-slate-300"
            >
              <option value="Active">Active (open + in progress)</option>
              <option value="All">All statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="pb-3 pr-3 font-medium">ID</th>
                  <th className="pb-3 pr-3 font-medium">Risk</th>
                  <th className="pb-3 pr-3 text-center font-medium whitespace-nowrap">L × I</th>
                  <th className="pb-3 pr-3 font-medium">Level</th>
                  <th className="pb-3 pr-3 font-medium">Owner</th>
                  <th className="pb-3 pr-3 font-medium">Status</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((r) => {
                  const level = riskLevel(r.likelihood, r.impact);
                  return (
                    <tr key={r.id} className="align-top">
                      <td className="py-3 pr-3 font-mono text-xs whitespace-nowrap text-cyan-400">{r.id}</td>
                      <td className="py-3 pr-3">
                        <p className="text-slate-200">{r.title}</p>
                        <p className="text-xs text-slate-500">
                          {r.threat}
                          {r.source?.startsWith("assessment:") && " · from assessment"}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-center text-slate-400 tabular-nums whitespace-nowrap">
                        {r.likelihood} × {r.impact}
                      </td>
                      <td className="py-3 pr-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs ${levelBadge[level]}`}>{level}</span>
                      </td>
                      <td className="py-3 pr-3 text-slate-400">{r.owner || "—"}</td>
                      <td className="py-3 pr-3">
                        <select
                          value={r.status}
                          onChange={(e) => updateRisk(r.id, { status: e.target.value as RiskStatus })}
                          className={`rounded-md border border-white/10 bg-[#0d182d] px-2 py-1 text-xs ${statusStyle[r.status]}`}
                          aria-label={`Status of ${r.id}`}
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <button
                          onClick={() => setEditing(r)}
                          className="p-1.5 text-slate-500 hover:text-slate-200"
                          aria-label={`Edit ${r.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete ${r.id}: ${r.title}?`)) deleteRisk(r.id);
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-300"
                          aria-label={`Delete ${r.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No risks match these filters.</p>}
          </div>
        </div>

        {/* Heatmap */}
        <div className="card p-5 xl:w-[340px]">
          <h2 className="font-medium text-white">Heatmap</h2>
          <p className="mb-4 text-xs text-slate-500">Active risks only</p>
          <RiskHeatmap risks={active} stacked />
        </div>
      </div>

      {editing && (
        <RiskForm
          heading={editing === "new" ? "Add risk" : `Edit ${editing.id}`}
          initial={editing === "new" ? emptyDraft : editing}
          onClose={() => setEditing(null)}
          onSave={(d) => {
            if (editing === "new") addRisks([d]);
            else updateRisk(editing.id, d);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
