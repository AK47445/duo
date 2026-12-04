"use client";

// Risk register: individual risks with owner and status, plus an activity log.
// Stored in this browser (no database yet), seeded with sample risks.

import { useCallback, useEffect, useState } from "react";
import { risks as sampleRisks, recentActivity as sampleActivity, type Activity } from "./demo-data";
import { domains, scoreAssessment, type Answers, type Threat, threats } from "./assessment";
import { readJson } from "./storage";

// Storage keys keep the old "risklens." prefix so data saved before the rename still loads.
export const REGISTER_KEY = "risklens.register.v1";
export const ACTIVITY_KEY = "risklens.activity.v1";

export type Level = 1 | 2 | 3 | 4 | 5;
export type RiskStatus = "Open" | "In progress" | "Mitigated" | "Accepted";
export const statuses: RiskStatus[] = ["Open", "In progress", "Mitigated", "Accepted"];

export type RegisterRisk = {
  id: string;
  title: string;
  threat: Threat;
  likelihood: Level;
  impact: Level;
  owner: string;
  status: RiskStatus;
  notes: string;
  /** e.g. "assessment:mfa-admin" when imported from an assessment gap */
  source?: string;
  updatedAt: string;
};

export type RiskDraft = Omit<RegisterRisk, "id" | "updatedAt">;

/** Mitigated and accepted risks drop off the heatmap. */
export const isActive = (r: RegisterRisk) => r.status === "Open" || r.status === "In progress";

const sampleThreat: Record<string, Threat> = {
  "R-01": "Ransomware",
  "R-02": "Phishing",
  "R-03": "Cloud misconfig",
  "R-04": "Phishing",
  "R-05": "Insider threats",
  "R-06": "Ransomware",
  "R-07": "Data leakage",
  "R-08": "Data leakage",
  "R-09": "Cloud misconfig",
  "R-10": "Insider threats",
};

const today = () => new Date().toLocaleDateString("en-CA");

export function sampleRegister(): RegisterRisk[] {
  return sampleRisks.map((r) => ({
    ...r,
    threat: sampleThreat[r.id] ?? "Data leakage",
    status: r.id === "R-06" ? "In progress" : "Open",
    notes: "",
    updatedAt: "2026-11-28",
  }));
}

function nextId(list: RegisterRisk[]) {
  const max = list.reduce((m, r) => Math.max(m, Number(r.id.replace(/\D/g, "")) || 0), 0);
  return `R-${String(max + 1).padStart(2, "0")}`;
}

const activityStatus: Record<RiskStatus, Activity["status"]> = {
  Open: "Open",
  "In progress": "In progress",
  Mitigated: "Resolved",
  Accepted: "Resolved",
};

/** Turn assessment gaps into draft risks (skipping ones already imported). */
export function draftsFromAssessment(answers: Answers, existing: RegisterRisk[]): RiskDraft[] {
  const { gaps, threatExposure } = scoreAssessment(answers);
  const exposureOf = (t: Threat) => threatExposure.find((e) => e.threat === t)?.exposure ?? 50;
  const have = new Set(existing.map((r) => r.source).filter(Boolean));
  return gaps
    .filter((g) => !have.has(`assessment:${g.id}`))
    .map((g) => {
      // Main threat = the one this control mitigates that the company is most exposed to.
      const threat = [...g.mitigates].sort((a, b) => exposureOf(b) - exposureOf(a))[0] ?? threats[0];
      const likelihood = Math.min(5, Math.max(1, Math.ceil(exposureOf(threat) / 20))) as Level;
      const impact = Math.min(5, g.weight + 2) as Level;
      const domain = domains.find((d) => d.questions.some((q) => q.id === g.id))?.name ?? "";
      return {
        title: `Gap: ${g.text.replace(/^(Is|Are|Do|Does|Have you)\s+/i, "").replace(/\?$/, "")}`,
        threat,
        likelihood,
        impact,
        owner: domain,
        status: "Open" as RiskStatus,
        notes: g.fix,
        source: `assessment:${g.id}`,
      };
    });
}

export function useRegister() {
  const [loaded, setLoaded] = useState(false);
  const [risks, setRisks] = useState<RegisterRisk[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage
    setRisks(readJson<RegisterRisk[]>(REGISTER_KEY) ?? sampleRegister());
    setActivity(readJson<Activity[]>(ACTIVITY_KEY) ?? sampleActivity);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(REGISTER_KEY, JSON.stringify(risks));
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
  }, [risks, activity, loaded]);

  const log = useCallback((event: string, category: string, status: Activity["status"]) => {
    setActivity((a) => [{ date: today(), event, category, status }, ...a].slice(0, 50));
  }, []);

  const addRisks = useCallback(
    (drafts: RiskDraft[]) => {
      if (!drafts.length) return;
      setRisks((prev) => {
        const next = [...prev];
        for (const d of drafts) next.push({ ...d, id: nextId(next), updatedAt: today() });
        return next;
      });
      log(
        drafts.length === 1 ? `Risk added: ${drafts[0].title}` : `${drafts.length} risks imported from assessment`,
        drafts.length === 1 ? drafts[0].threat : "Assessment",
        "Open"
      );
    },
    [log]
  );

  const updateRisk = useCallback(
    (id: string, patch: Partial<RiskDraft>) => {
      const before = risks.find((r) => r.id === id);
      setRisks((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: today() } : r)));
      if (before && patch.status && patch.status !== before.status) {
        log(`${before.id} ${patch.status.toLowerCase()}: ${before.title}`, before.threat, activityStatus[patch.status]);
      }
    },
    [risks, log]
  );

  const deleteRisk = useCallback(
    (id: string) => {
      const r = risks.find((x) => x.id === id);
      setRisks((prev) => prev.filter((x) => x.id !== id));
      if (r) log(`Risk removed: ${r.title}`, r.threat, "Resolved");
    },
    [risks, log]
  );

  const resetToSample = useCallback(() => {
    setRisks(sampleRegister());
    setActivity(sampleActivity);
  }, []);

  return { loaded, risks, activity, addRisks, updateRisk, deleteRisk, resetToSample };
}
