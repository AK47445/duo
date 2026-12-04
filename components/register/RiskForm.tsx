"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { threats } from "@/lib/assessment";
import { riskLevel } from "@/lib/demo-data";
import { statuses, type Level, type RiskDraft } from "@/lib/register";

const levels: Level[] = [1, 2, 3, 4, 5];
const likelihoodLabel = ["Rare", "Unlikely", "Possible", "Likely", "Almost certain"];
const impactLabel = ["Minimal", "Minor", "Moderate", "Major", "Severe"];

export const emptyDraft: RiskDraft = {
  title: "",
  threat: "Ransomware",
  likelihood: 3,
  impact: 3,
  owner: "",
  status: "Open",
  notes: "",
};

const input =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400";

export default function RiskForm({
  initial,
  heading,
  onSave,
  onClose,
}: {
  initial: RiskDraft;
  heading: string;
  onSave: (d: RiskDraft) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<RiskDraft>(initial);
  const titleRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof RiskDraft>(k: K, v: RiskDraft[K]) => setD((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const level = riskLevel(d.likelihood, d.impact);
  const valid = d.title.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSave({ ...d, title: d.title.trim(), owner: d.owner.trim() });
        }}
        className="card max-h-[90vh] w-full max-w-lg overflow-y-auto bg-[#0d182d] p-6"
        role="dialog"
        aria-modal="true"
        aria-label={heading}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{heading}</h2>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-300" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block text-sm text-slate-400">
            Risk
            <input
              ref={titleRef}
              value={d.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Ransomware via unpatched VPN"
              className={input}
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm text-slate-400">
              Threat
              <select value={d.threat} onChange={(e) => set("threat", e.target.value as RiskDraft["threat"])} className={input}>
                {threats.map((t) => (
                  <option key={t} value={t} className="bg-[#0d182d]">
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-400">
              Status
              <select value={d.status} onChange={(e) => set("status", e.target.value as RiskDraft["status"])} className={input}>
                {statuses.map((s) => (
                  <option key={s} value={s} className="bg-[#0d182d]">
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-400">
              Likelihood
              <select
                value={d.likelihood}
                onChange={(e) => set("likelihood", Number(e.target.value) as Level)}
                className={input}
              >
                {levels.map((l) => (
                  <option key={l} value={l} className="bg-[#0d182d]">
                    {l} · {likelihoodLabel[l - 1]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-400">
              Impact
              <select value={d.impact} onChange={(e) => set("impact", Number(e.target.value) as Level)} className={input}>
                {levels.map((l) => (
                  <option key={l} value={l} className="bg-[#0d182d]">
                    {l} · {impactLabel[l - 1]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="text-sm text-slate-400">
            Risk score: <span className="font-medium text-white">{d.likelihood * d.impact}</span>{" "}
            <span className="text-slate-500">({level})</span>
          </p>

          <label className="block text-sm text-slate-400">
            Owner
            <input
              value={d.owner}
              onChange={(e) => set("owner", e.target.value)}
              placeholder="Team or person responsible"
              className={input}
            />
          </label>

          <label className="block text-sm text-slate-400">
            Notes / treatment plan
            <textarea
              value={d.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={3}
              className={input}
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-slate-200">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid}
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
          >
            Save risk
          </button>
        </div>
      </form>
    </div>
  );
}
