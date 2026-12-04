// All data in this file is simulated for a fictional company.
// It does not come from any real scan, audit, or certification.

export const company = {
  name: "Halcyon Freight Co.",
  industry: "Logistics",
  employees: 420,
  lastAssessment: "2026-11-28",
};

export const kpis = {
  securityScore: 72,
  scoreLabel: "Moderate risk",
  annualExposure: 485_000,
  controlsImplemented: 18,
  controlsTotal: 25,
};

export const scoreTrend = [
  { month: "Jun", score: 58 },
  { month: "Jul", score: 61 },
  { month: "Aug", score: 60 },
  { month: "Sep", score: 65 },
  { month: "Oct", score: 69 },
  { month: "Nov", score: 72 },
];

export type RiskCategory = {
  name: string;
  score: number; // 0-100, higher = more exposure
};

export const riskCategories: RiskCategory[] = [
  { name: "Ransomware", score: 92 },
  { name: "Phishing", score: 78 },
  { name: "Cloud misconfig", score: 64 },
  { name: "Insider threats", score: 38 },
  { name: "Data leakage", score: 25 },
];

export type Risk = {
  id: string;
  title: string;
  likelihood: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  owner: string;
};

export const risks: Risk[] = [
  { id: "R-01", title: "Ransomware via unpatched VPN", likelihood: 4, impact: 5, owner: "IT Ops" },
  { id: "R-02", title: "Credential phishing of dispatch staff", likelihood: 5, impact: 4, owner: "Security" },
  { id: "R-03", title: "Public S3 bucket with shipping manifests", likelihood: 3, impact: 4, owner: "Cloud" },
  { id: "R-04", title: "No MFA on admin accounts", likelihood: 4, impact: 4, owner: "IT Ops" },
  { id: "R-05", title: "Former employee accounts still active", likelihood: 3, impact: 3, owner: "HR / IT" },
  { id: "R-06", title: "Backups not tested for restore", likelihood: 2, impact: 5, owner: "IT Ops" },
  { id: "R-07", title: "Vendor portal shares passwords", likelihood: 3, impact: 2, owner: "Procurement" },
  { id: "R-08", title: "Laptops without disk encryption", likelihood: 2, impact: 3, owner: "IT Ops" },
  { id: "R-09", title: "Outdated WordPress marketing site", likelihood: 4, impact: 2, owner: "Marketing" },
  { id: "R-10", title: "USB data exfiltration", likelihood: 1, impact: 3, owner: "Security" },
];

export type Activity = {
  date: string;
  event: string;
  category: string;
  status: "Resolved" | "In progress" | "Open";
};

export const recentActivity: Activity[] = [
  { date: "2026-11-30", event: "MFA rolled out to finance team", category: "Access control", status: "Resolved" },
  { date: "2026-11-29", event: "Phishing simulation: 14% click rate", category: "Awareness", status: "In progress" },
  { date: "2026-11-27", event: "Public S3 bucket flagged in review", category: "Cloud", status: "Open" },
  { date: "2026-11-25", event: "VPN firmware patch scheduled", category: "Vulnerability", status: "In progress" },
  { date: "2026-11-22", event: "Offboarding checklist updated", category: "Identity", status: "Resolved" },
];

export function riskLevel(likelihood: number, impact: number) {
  const s = likelihood * impact;
  if (s >= 15) return "Critical";
  if (s >= 10) return "High";
  if (s >= 5) return "Medium";
  return "Low";
}

export const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/assessment", label: "Risk Assessment" },
  { href: "/register", label: "Risk Register" },
  { href: "/financial", label: "Financial Exposure" },
  { href: "/compliance", label: "Compliance" },
  { href: "/consultant", label: "AI Consultant" },
  { href: "/reports", label: "Reports" },
  { href: "/settings", label: "Settings" },
  { href: "/guide", label: "How to use" },
] as const;
