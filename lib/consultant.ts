// AI consultant: the data snapshot it reasons over, and the built-in (no-API) answers.
// Pure functions only, so both the browser and the API route can use them.

import { scoreAssessment, type Answers, type Threat } from "./assessment";
import { expectedLosses, fixRois, threatModels, type CompanyProfile } from "./financial";
import { riskLevel } from "./demo-data";
import { assessCompliance } from "./compliance";
import type { RegisterRisk } from "./register";

export type ConsultantContext = {
  company: { name: string; employees: number; annualRevenue: number; sensitiveRecords: number };
  usingDemoAnswers: boolean;
  score: number;
  rating: string;
  answered: number;
  totalQuestions: number;
  areaScores: { area: string; score: number }[];
  threats: { threat: Threat; exposure: number; likelihoodPerYear: number; costPerIncident: number; expectedAnnualLoss: number }[];
  totalExpectedAnnualLoss: number;
  gaps: { control: string; answer: string; critical: boolean; fix: string; reduces: Threat[] }[];
  topFixes: { fix: string; yearlyCost: number; riskReduced: number; netBenefit: number }[];
  activeRisks: { id: string; title: string; threat: Threat; level: string; likelihood: number; impact: number; owner: string; status: string }[];
  /** Readiness estimate over the requirements the assessment tests (not an audit). */
  compliance: { framework: string; readinessPercent: number; met: number; partial: number; gaps: string[] }[];
};

export function buildContext(
  companyName: string,
  answers: Answers,
  usingDemo: boolean,
  profile: CompanyProfile,
  register: RegisterRisk[]
): ConsultantContext {
  const r = scoreAssessment(answers);
  const losses = expectedLosses(answers, profile);
  return {
    company: { ...profile, name: companyName },
    usingDemoAnswers: usingDemo,
    score: r.score,
    rating: r.rating,
    answered: r.answered,
    totalQuestions: r.total,
    areaScores: r.domainScores.map((d) => ({ area: d.name, score: d.score })),
    threats: losses.rows.map((t) => ({
      threat: t.threat,
      exposure: t.exposure,
      likelihoodPerYear: Math.round(t.likelihood * 100) / 100,
      costPerIncident: Math.round(t.impact),
      expectedAnnualLoss: Math.round(t.ale),
    })),
    totalExpectedAnnualLoss: Math.round(losses.total),
    gaps: r.gaps.slice(0, 10).map((g) => ({
      control: g.text,
      answer: g.answer ?? "unanswered",
      critical: g.weight === 3,
      fix: g.fix,
      reduces: g.mitigates,
    })),
    topFixes: fixRois(answers, profile)
      .slice(0, 5)
      .map((f) => ({
        fix: f.fix,
        yearlyCost: Math.round(f.cost),
        riskReduced: Math.round(f.riskReduction),
        netBenefit: Math.round(f.netBenefit),
      })),
    activeRisks: register
      .filter((x) => x.status === "Open" || x.status === "In progress")
      .sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact)
      .slice(0, 15)
      .map((x) => ({
        id: x.id,
        title: x.title,
        threat: x.threat,
        level: riskLevel(x.likelihood, x.impact),
        likelihood: x.likelihood,
        impact: x.impact,
        owner: x.owner,
        status: x.status,
      })),
    compliance: assessCompliance(answers).map((f) => ({
      framework: f.framework.short,
      readinessPercent: f.readiness,
      met: f.met,
      partial: f.partial,
      gaps: f.requirements.filter((r) => r.status === "Gap").map((r) => `${r.id} ${r.name}`),
    })),
  };
}

export const SYSTEM_PROMPT = `You are the RiskLens AI security consultant, built into a cyber risk dashboard for small and mid-size businesses.

You answer questions from the business's owner or IT lead using the JSON snapshot of their data provided below: their security assessment score and gaps, expected annual loss per threat, the ranked list of fixes, and their active risk register.

How to answer:
- Ground every claim in the snapshot. Quote their actual numbers (score, dollar amounts, risk IDs). If the snapshot doesn't contain what's needed, say so rather than guessing.
- Write for a business owner, not a security engineer: plain English, no unexplained acronyms, short paragraphs or a few bullets.
- When recommending actions, prioritize by the snapshot's net benefit and criticality, and say why in one line each.
- Keep answers under about 200 words unless the user asks for more detail (for example an executive summary).
- The dollar figures come from an illustrative planning model, not a quote or a forecast. Mention that when someone asks you to rely on an exact figure.
- Compliance figures are a readiness estimate over the subset of each framework the assessment tests. Never say the company is compliant or certified; say what's ready and what's missing.
- If usingDemoAnswers is true, the numbers come from demo answers for a fictional company; suggest taking the assessment for real results when relevant.
- Use simple Markdown only: **bold**, bullet lists starting with "- ", and numbered lists. No tables or headings.`;

const money = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}K` : `$${Math.round(n)}`;

const threatWords: Record<Threat, string[]> = {
  Ransomware: ["ransomware", "ransom", "encrypt", "backup"],
  Phishing: ["phishing", "phish", "email", "scam", "wire"],
  "Cloud misconfig": ["cloud", "s3", "bucket", "aws", "misconfig"],
  "Insider threats": ["insider", "employee", "staff", "offboard"],
  "Data leakage": ["leak", "data", "breach", "records", "usb"],
};

const threatPlain: Record<Threat, string> = {
  Ransomware: "malware that locks your files and systems until you pay",
  Phishing: "fake emails or calls that trick staff into giving up passwords or sending money",
  "Cloud misconfig": "cloud storage or services accidentally left open to the internet",
  "Insider threats": "current or former staff misusing access they shouldn't still have",
  "Data leakage": "sensitive customer or company data getting out, by accident or on purpose",
};

/** Rule-based answer used when no Claude API key is configured. */
export function builtInAnswer(question: string, c: ConsultantContext): string {
  const q = question.toLowerCase();
  const demoNote = c.usingDemoAnswers
    ? "\n\n_These numbers come from demo answers. Take the Risk Assessment for your own results._"
    : "";
  const top = c.threats[0];

  if (/complian|soc ?2|iso|27001|nist|audit|certif|framework/.test(q)) {
    const named = c.compliance.filter((f) => q.includes(f.framework.toLowerCase().replace(/ .*/, "")));
    const list = named.length ? named : c.compliance;
    return [
      list
        .map(
          (f) =>
            `**${f.framework}:** ${f.readinessPercent}% ready (${f.met} met, ${f.partial} partial, ${f.gaps.length} gaps)${
              f.gaps.length ? `. Gaps: ${f.gaps.slice(0, 3).join("; ")}${f.gaps.length > 3 ? "…" : ""}` : ""
            }`
        )
        .join("\n\n"),
      "This is a readiness estimate over the requirements the assessment tests, not an audit or certification. ISO 27001 and SOC 2 also need documented policies and an independent auditor.",
      "The Compliance page shows the evidence and the fix for each requirement.",
    ].join("\n\n") + demoNote;
  }

  const threat = (Object.keys(threatWords) as Threat[]).find((t) => threatWords[t].some((w) => q.includes(w)));
  if (threat && !/summary|executive|board/.test(q)) {
    const t = c.threats.find((x) => x.threat === threat)!;
    const related = c.gaps.filter((g) => g.reduces.includes(threat)).slice(0, 3);
    const risks = c.activeRisks.filter((r) => r.threat === threat).slice(0, 3);
    return [
      `**${threat}** is ${threatPlain[threat]}.`,
      `Your exposure is **${t.exposure}/100**. The model puts the chance of a damaging incident at about **${Math.round(t.likelihoodPerYear * 100)}% a year**, costing roughly **${money(t.costPerIncident)}** each time (${threatModels[threat].explain}). That's an expected loss of **${money(t.expectedAnnualLoss)} a year**.`,
      related.length
        ? `Controls that would bring it down:\n${related.map((g) => `- ${g.fix}`).join("\n")}`
        : "All the controls that reduce this threat are already in place.",
      risks.length ? `Related risks in your register: ${risks.map((r) => `${r.id} (${r.level})`).join(", ")}.` : "",
    ]
      .filter(Boolean)
      .join("\n\n") + demoNote;
  }

  if (/start|first|priorit|fix|do next|should i|recommend|quick win/.test(q)) {
    const fixes = c.topFixes.slice(0, 3);
    if (!fixes.length) return "Every control in the assessment is already in place. Focus on keeping them that way and retesting regularly." + demoNote;
    return [
      "Start with the fixes that remove the most risk for the money:",
      fixes
        .map((f, i) => `${i + 1}. **${f.fix}** About ${money(f.yearlyCost)} a year, cuts expected loss by about ${money(f.riskReduced)}.`)
        .join("\n"),
      "The Financial Exposure page lets you build a full plan and see the combined effect.",
    ].join("\n\n") + demoNote;
  }

  if (/cost|money|loss|dollar|budget|spend|roi|worth|afford/.test(q)) {
    return [
      `Your total expected annual loss across the five threats is **${money(c.totalExpectedAnnualLoss)}**.`,
      `The biggest driver is **${top.threat}** at ${money(top.expectedAnnualLoss)} a year.`,
      c.topFixes[0]
        ? `The best-value fix is to ${c.topFixes[0].fix.charAt(0).toLowerCase() + c.topFixes[0].fix.slice(1)} It costs about ${money(c.topFixes[0].yearlyCost)} a year and removes about ${money(c.topFixes[0].riskReduced)} of expected loss.`
        : "",
      "These figures come from an illustrative planning model. Use them to compare options, not as a forecast.",
    ]
      .filter(Boolean)
      .join("\n\n") + demoNote;
  }

  if (/summary|executive|board|overview|explain my|how are we|how bad/.test(q)) {
    const critical = c.gaps.filter((g) => g.critical);
    return [
      `**${c.company.name}** scores **${c.score}/100** on the security assessment, rated **${c.rating.toLowerCase()} risk**.`,
      `Expected annual loss is about **${money(c.totalExpectedAnnualLoss)}**, led by ${c.threats
        .slice(0, 2)
        .map((t) => `${t.threat.toLowerCase()} (${money(t.expectedAnnualLoss)})`)
        .join(" and ")}.`,
      critical.length
        ? `${critical.length} critical control${critical.length > 1 ? "s are" : " is"} missing or partial, including: ${critical
            .slice(0, 3)
            .map((g) => g.control.replace(/\?$/, "").toLowerCase())
            .join("; ")}.`
        : "All critical controls are in place.",
      c.topFixes.length
        ? `Recommended next step: ${c.topFixes[0].fix.charAt(0).toLowerCase() + c.topFixes[0].fix.slice(1)}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n") + demoNote;
  }

  if (/risk|worst|biggest|danger|critical|register/.test(q)) {
    const risks = c.activeRisks.slice(0, 4);
    return [
      `Your biggest financial risk is **${top.threat}** (${money(top.expectedAnnualLoss)} expected per year).`,
      risks.length
        ? `Highest-rated active risks in your register:\n${risks.map((r) => `- **${r.id}** ${r.title} (${r.level}, owner: ${r.owner || "unassigned"})`).join("\n")}`
        : "Your risk register has no active risks.",
    ].join("\n\n") + demoNote;
  }

  if (/score|rating|grade/.test(q)) {
    const weakest = [...c.areaScores].sort((a, b) => a.score - b.score).slice(0, 2);
    return [
      `Your security score is **${c.score}/100** (${c.rating.toLowerCase()} risk). It's a weighted average of 19 controls: critical controls count three times as much as good-practice ones, and "Partially" earns half credit.`,
      `Your weakest areas are ${weakest.map((a) => `**${a.area}** (${a.score})`).join(" and ")}. Fixing critical controls there moves the score fastest.`,
    ].join("\n\n") + demoNote;
  }

  return [
    "I'm running in built-in mode, so I can answer questions about your own data, like:",
    "- What should we fix first?\n- What's our biggest risk?\n- How much could ransomware cost us?\n- Give me an executive summary\n- Why is our score what it is?",
    "Add a Claude API key to unlock open-ended answers. The setup steps are in the README.",
  ].join("\n\n");
}
