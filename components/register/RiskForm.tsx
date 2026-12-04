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
  "mt-1.5 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-ink";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSave({ ...d, title: d.title.trim(), owner: d.owner.trim() });
        }}
        className="card max-h-[90vh] w-full max-w-lg overflow-y-auto bg-surface p-6"
        role="dialog"
        aria-modal="true"
        aria-label={heading}
      >
        <div className="flex items-center justify-between">
          <h2 className="section-title text-xl">{heading}</h2>
          <button type="button" onClick={onClose} className="text-faint hover:text-ink-2" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block text-sm text-muted">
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
            <label className="block text-sm text-muted">
              Threat
              <select value={d.threat} onChange={(e) => set("threat", e.target.value as RiskDraft["threat"])} className={input}>
                {threats.map((t) => (
                  <option key={t} value={t} className="bg-surface">
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-muted">
              Status
              <select value={d.status} onChange={(e) => set("status", e.target.value as RiskDraft["status"])} className={input}>
                {statuses.map((s) => (
                  <option key={s} value={s} className="bg-surface">
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-muted">
              Likelihood
              <select
                value={d.likelihood}
                onChange={(e) => set("likelihood", Number(e.target.value) as Level)}
                className={input}
              >
                {levels.map((l) => (
                  <option key={l} value={l} className="bg-surface">
                    {l} · {likelihoodLabel[l - 1]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-muted">
              Impact
              <select value={d.impact} onChange={(e) => set("impact", Number(e.target.value) as Level)} className={input}>
                {levels.map((l) => (
                  <option key={l} value={l} className="bg-surface">
                    {l} · {impactLabel[l - 1]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="text-sm text-muted">
            Risk score: <span className="font-medium text-ink">{d.likelihood * d.impact}</span>{" "}
            <span className="text-faint">({level})</span>
          </p>

          <label className="block text-sm text-muted">
            Owner
            <input
              value={d.owner}
              onChange={(e) => set("owner", e.target.value)}
              placeholder="Team or person responsible"
              className={input}
            />
          </label>

          <label className="block text-sm text-muted">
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
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-muted hover:text-ink">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink/85 disabled:opacity-40"
          >
            Save risk
          </button>
        </div>
      </form>
    </div>
  );
}
