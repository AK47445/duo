// Financial risk model: expected annual loss (ALE) per threat and the ROI of each fix.
// ALE = annual likelihood × cost per incident. All constants are illustrative
// planning assumptions, not industry statistics; they're kept here so they're easy to tune.

import { allQuestions, scoreAssessment, type Answers, type Threat } from "./assessment";

export type CompanyProfile = {
  name: string;
  annualRevenue: number;
  employees: number;
  sensitiveRecords: number;
};

/** The numeric fields that drive the loss model. */
export type NumericProfileKey = Exclude<keyof CompanyProfile, "name">;

export const defaultProfile: CompanyProfile = {
  name: "Halcyon Freight Co.",
  annualRevenue: 40_000_000,
  employees: 420,
  sensitiveRecords: 150_000,
};

/** Cost per exposed sensitive record (notification, legal, credit monitoring, lost business). */
export const COST_PER_RECORD = 150;

type ThreatModel = {
  /** Chance per year of a damaging incident for an average company (exposure 50/100). */
  baseLikelihood: number;
  explain: string;
  impact: (p: CompanyProfile) => number;
};

const dailyRevenue = (p: CompanyProfile) => p.annualRevenue / 365;

export const threatModels: Record<Threat, ThreatModel> = {
  Ransomware: {
    baseLikelihood: 0.15,
    explain: "7 days of lost revenue + $300 per employee to rebuild systems + $100k incident response",
    impact: (p) => dailyRevenue(p) * 7 + p.employees * 300 + 100_000,
  },
  Phishing: {
    baseLikelihood: 0.3,
    explain: "$60k average fraud / wire loss + $50 per employee for account cleanup",
    impact: (p) => 60_000 + p.employees * 50,
  },
  "Cloud misconfig": {
    baseLikelihood: 0.1,
    explain: "20% of sensitive records exposed × $150 per record",
    impact: (p) => p.sensitiveRecords * 0.2 * COST_PER_RECORD,
  },
  "Insider threats": {
    baseLikelihood: 0.08,
    explain: "5% of sensitive records taken × $150 per record + 0.1% of revenue",
    impact: (p) => p.sensitiveRecords * 0.05 * COST_PER_RECORD + p.annualRevenue * 0.001,
  },
  "Data leakage": {
    baseLikelihood: 0.12,
    explain: "10% of sensitive records leaked × $150 per record",
    impact: (p) => p.sensitiveRecords * 0.1 * COST_PER_RECORD,
  },
};

/**
 * Scale the base likelihood by how exposed the company is.
 * Exposure 0 → 20% of base, 50 → 100% of base, 100 → 180% of base.
 */
export function likelihoodFor(threat: Threat, exposure: number) {
  const factor = 0.2 + 1.6 * (exposure / 100);
  return Math.min(0.95, threatModels[threat].baseLikelihood * factor);
}

export type ThreatLoss = {
  threat: Threat;
  exposure: number;
  likelihood: number;
  impact: number;
  ale: number;
};

export function expectedLosses(answers: Answers, profile: CompanyProfile) {
  const { threatExposure } = scoreAssessment(answers);
  const rows: ThreatLoss[] = threatExposure
    .map(({ threat, exposure }) => {
      const likelihood = likelihoodFor(threat, exposure);
      const impact = threatModels[threat].impact(profile);
      return { threat, exposure, likelihood, impact, ale: likelihood * impact };
    })
    .sort((a, b) => b.ale - a.ale);
  return { rows, total: rows.reduce((s, r) => s + r.ale, 0) };
}

/** Rough yearly cost to put each control fully in place (tools + staff time). */
const fixCosts: Record<string, { fixed: number; perEmployee: number }> = {
  "mfa-admin": { fixed: 2_000, perEmployee: 0 },
  "mfa-all": { fixed: 3_000, perEmployee: 36 },
  offboarding: { fixed: 4_000, perEmployee: 0 },
  "least-privilege": { fixed: 8_000, perEmployee: 0 },
  patching: { fixed: 12_000, perEmployee: 20 },
  edr: { fixed: 2_000, perEmployee: 60 },
  "disk-encryption": { fixed: 3_000, perEmployee: 5 },
  usb: { fixed: 2_000, perEmployee: 4 },
  "public-storage": { fixed: 3_000, perEmployee: 0 },
  "cloud-logging": { fixed: 6_000, perEmployee: 0 },
  firewall: { fixed: 8_000, perEmployee: 0 },
  segmentation: { fixed: 25_000, perEmployee: 0 },
  training: { fixed: 2_000, perEmployee: 25 },
  "phish-sim": { fixed: 2_000, perEmployee: 15 },
  "helpdesk-verify": { fixed: 3_000, perEmployee: 0 },
  backups: { fixed: 15_000, perEmployee: 10 },
  "restore-test": { fixed: 5_000, perEmployee: 0 },
  "data-classification": { fixed: 10_000, perEmployee: 0 },
  "ir-plan": { fixed: 6_000, perEmployee: 0 },
};

export function fixCost(questionId: string, profile: CompanyProfile) {
  const c = fixCosts[questionId] ?? { fixed: 5_000, perEmployee: 0 };
  return c.fixed + c.perEmployee * profile.employees;
}

export type FixRoi = {
  id: string;
  text: string;
  fix: string;
  cost: number;
  riskReduction: number;
  netBenefit: number;
  /** Return on security investment: (risk reduction − cost) / cost */
  roi: number;
};

/** For every control not fully in place: how much expected loss goes away if it's fixed. */
export function fixRois(answers: Answers, profile: CompanyProfile): FixRoi[] {
  const baseline = expectedLosses(answers, profile).total;
  return allQuestions
    .filter((q) => answers[q.id] !== "yes")
    .map((q) => {
      const after = expectedLosses({ ...answers, [q.id]: "yes" }, profile).total;
      const cost = fixCost(q.id, profile);
      const riskReduction = baseline - after;
      return {
        id: q.id,
        text: q.text,
        fix: q.fix,
        cost,
        riskReduction,
        netBenefit: riskReduction - cost,
        roi: (riskReduction - cost) / cost,
      };
    })
    .sort((a, b) => b.netBenefit - a.netBenefit);
}

/** Expected loss after applying a set of fixes together (fixes overlap, so this isn't a simple sum). */
export function lossAfterFixes(answers: Answers, profile: CompanyProfile, ids: string[]) {
  const fixed = { ...answers };
  for (const id of ids) fixed[id] = "yes";
  return expectedLosses(fixed, profile).total;
}
