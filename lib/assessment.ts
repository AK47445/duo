// Risk assessment engine: questions, weights, and scoring.
// Pure functions only, so the dashboard and reports can reuse them later.

export type Threat = "Ransomware" | "Phishing" | "Cloud misconfig" | "Insider threats" | "Data leakage";

export const threats: Threat[] = ["Ransomware", "Phishing", "Cloud misconfig", "Insider threats", "Data leakage"];

export type Answer = "yes" | "partial" | "no" | "unsure";

export const answerOptions: { value: Answer; label: string; credit: number }[] = [
  { value: "yes", label: "Yes", credit: 1 },
  { value: "partial", label: "Partially", credit: 0.5 },
  { value: "no", label: "No", credit: 0 },
  { value: "unsure", label: "Not sure", credit: 0 },
];

export type Question = {
  id: string;
  text: string;
  help: string;
  /** 3 = critical control, 2 = important, 1 = good practice */
  weight: 1 | 2 | 3;
  mitigates: Threat[];
  fix: string;
};

export type Domain = {
  id: string;
  name: string;
  questions: Question[];
};

export const domains: Domain[] = [
  {
    id: "identity",
    name: "Identity & access",
    questions: [
      {
        id: "mfa-admin",
        text: "Is multi-factor authentication (MFA) required for all admin accounts?",
        help: "Admin accounts are the first thing attackers go after.",
        weight: 3,
        mitigates: ["Ransomware", "Phishing", "Insider threats"],
        fix: "Enforce MFA on every admin and privileged account, starting with email, VPN and cloud consoles.",
      },
      {
        id: "mfa-all",
        text: "Is MFA required for all employees on email and remote access?",
        help: "Stolen passwords are useless without the second factor.",
        weight: 3,
        mitigates: ["Phishing", "Ransomware"],
        fix: "Roll MFA out to all staff on email, VPN and SaaS apps. Prefer app-based or hardware keys over SMS.",
      },
      {
        id: "offboarding",
        text: "Are accounts disabled the same day an employee leaves?",
        help: "Old accounts are an easy, unnoticed way in.",
        weight: 2,
        mitigates: ["Insider threats", "Data leakage"],
        fix: "Tie HR offboarding to an IT checklist that disables accounts and revokes access on the last day.",
      },
      {
        id: "least-privilege",
        text: "Do employees only have the access their role needs?",
        help: "Least privilege limits how far one compromised account can reach.",
        weight: 2,
        mitigates: ["Insider threats", "Data leakage", "Ransomware"],
        fix: "Run a quarterly access review and remove admin rights from everyday user accounts.",
      },
    ],
  },
  {
    id: "endpoint",
    name: "Devices & patching",
    questions: [
      {
        id: "patching",
        text: "Are critical security patches applied within 14 days?",
        help: "Most ransomware gets in through known, already-fixed bugs.",
        weight: 3,
        mitigates: ["Ransomware"],
        fix: "Set a patch SLA (critical within 14 days) and track VPNs, firewalls and servers first.",
      },
      {
        id: "edr",
        text: "Do all laptops and servers run endpoint protection (antivirus / EDR)?",
        help: "EDR spots and stops malicious behavior on devices.",
        weight: 3,
        mitigates: ["Ransomware", "Phishing"],
        fix: "Deploy a managed EDR tool on every endpoint and alert on devices that stop reporting.",
      },
      {
        id: "disk-encryption",
        text: "Are company laptops encrypted?",
        help: "A lost laptop shouldn't mean a data breach.",
        weight: 2,
        mitigates: ["Data leakage"],
        fix: "Turn on BitLocker / FileVault for all laptops and enforce it through device management.",
      },
      {
        id: "usb",
        text: "Is copying data to USB drives restricted?",
        help: "Removable media is a common way data walks out the door.",
        weight: 1,
        mitigates: ["Data leakage", "Insider threats"],
        fix: "Block or log USB storage through device policy, with exceptions approved by IT.",
      },
    ],
  },
  {
    id: "cloud",
    name: "Cloud & network",
    questions: [
      {
        id: "public-storage",
        text: "Are cloud storage buckets checked for public access?",
        help: "Misconfigured storage is one of the most common cloud leaks.",
        weight: 3,
        mitigates: ["Cloud misconfig", "Data leakage"],
        fix: "Block public access account-wide and run a weekly scan for any bucket that is exposed.",
      },
      {
        id: "cloud-logging",
        text: "Is logging turned on for your cloud accounts?",
        help: "Without logs you can't tell what happened during an incident.",
        weight: 2,
        mitigates: ["Cloud misconfig", "Insider threats"],
        fix: "Enable audit logging (e.g. CloudTrail) in every region and keep logs for at least a year.",
      },
      {
        id: "firewall",
        text: "Are remote access services (RDP, SSH) blocked from the open internet?",
        help: "Exposed RDP is a top ransomware entry point.",
        weight: 3,
        mitigates: ["Ransomware", "Cloud misconfig"],
        fix: "Close RDP/SSH to the internet and require VPN or a zero-trust gateway for remote access.",
      },
      {
        id: "segmentation",
        text: "Is the network segmented so one infected device can't reach everything?",
        help: "Segmentation slows down attackers moving through the network.",
        weight: 1,
        mitigates: ["Ransomware"],
        fix: "Separate guest, user, server and backup networks, and restrict traffic between them.",
      },
    ],
  },
  {
    id: "people",
    name: "People & awareness",
    questions: [
      {
        id: "training",
        text: "Do employees get security awareness training at least once a year?",
        help: "People are the target of most attacks.",
        weight: 2,
        mitigates: ["Phishing"],
        fix: "Run short annual training plus onboarding training for new hires.",
      },
      {
        id: "phish-sim",
        text: "Do you run phishing simulations?",
        help: "Simulations show who would click before a real attacker finds out.",
        weight: 2,
        mitigates: ["Phishing"],
        fix: "Run quarterly phishing simulations and give follow-up training to people who click.",
      },
      {
        id: "helpdesk-verify",
        text: "Does the help desk verify identity before resetting passwords?",
        help: "Attackers call help desks pretending to be employees.",
        weight: 2,
        mitigates: ["Phishing", "Insider threats"],
        fix: "Require a callback to a known number or a manager approval before any password or MFA reset.",
      },
    ],
  },
  {
    id: "resilience",
    name: "Data & recovery",
    questions: [
      {
        id: "backups",
        text: "Are backups kept offline or immutable (can't be changed by ransomware)?",
        help: "Ransomware deletes or encrypts backups it can reach.",
        weight: 3,
        mitigates: ["Ransomware"],
        fix: "Keep at least one backup copy offline or in immutable storage, separate from normal admin accounts.",
      },
      {
        id: "restore-test",
        text: "Have you tested restoring from backup in the last 6 months?",
        help: "An untested backup might not work when you need it.",
        weight: 2,
        mitigates: ["Ransomware"],
        fix: "Schedule a restore test twice a year and record how long it takes.",
      },
      {
        id: "data-classification",
        text: "Do you know where your sensitive data (customer, financial, HR) is stored?",
        help: "You can't protect data you don't know you have.",
        weight: 2,
        mitigates: ["Data leakage", "Insider threats"],
        fix: "Build a simple data inventory: what sensitive data you hold, where, and who can access it.",
      },
      {
        id: "ir-plan",
        text: "Do you have a written incident response plan?",
        help: "A plan cuts the time and cost of handling an incident.",
        weight: 2,
        mitigates: ["Ransomware", "Data leakage"],
        fix: "Write a 1–2 page incident response plan with contacts and steps, and walk through it once a year.",
      },
    ],
  },
];

export const allQuestions = domains.flatMap((d) => d.questions);

export type Answers = Record<string, Answer | undefined>;

const credit = (a: Answer | undefined) => answerOptions.find((o) => o.value === a)?.credit ?? 0;

function weightedScore(questions: Question[], answers: Answers) {
  const total = questions.reduce((s, q) => s + q.weight, 0);
  if (!total) return 0;
  const earned = questions.reduce((s, q) => s + q.weight * credit(answers[q.id]), 0);
  return Math.round((earned / total) * 100);
}

export type Rating = "Low" | "Moderate" | "High" | "Critical";

/** Security score bands (higher score = better protected). */
export function ratingFor(score: number): Rating {
  if (score >= 85) return "Low";
  if (score >= 70) return "Moderate";
  if (score >= 50) return "High";
  return "Critical";
}

export type Gap = Question & { answer: Answer | undefined; domain: string; priority: number };

export type AssessmentResult = {
  score: number;
  rating: Rating;
  answered: number;
  total: number;
  domainScores: { id: string; name: string; score: number }[];
  /** 0–100, higher = more exposed */
  threatExposure: { threat: Threat; exposure: number }[];
  gaps: Gap[];
};

export function scoreAssessment(answers: Answers): AssessmentResult {
  const score = weightedScore(allQuestions, answers);

  const domainScores = domains.map((d) => ({ id: d.id, name: d.name, score: weightedScore(d.questions, answers) }));

  const threatExposure = threats
    .map((t) => ({
      threat: t,
      exposure: 100 - weightedScore(allQuestions.filter((q) => q.mitigates.includes(t)), answers),
    }))
    .sort((a, b) => b.exposure - a.exposure);

  // A gap is any control not fully in place. Priority = weight × missing credit × threats covered.
  const gaps: Gap[] = domains
    .flatMap((d) =>
      d.questions.map((q) => {
        const a = answers[q.id];
        return {
          ...q,
          answer: a,
          domain: d.name,
          priority: q.weight * (1 - credit(a)) * (1 + q.mitigates.length / 5),
        };
      })
    )
    .filter((g) => g.priority > 0)
    .sort((a, b) => b.priority - a.priority);

  return {
    score,
    rating: ratingFor(score),
    answered: allQuestions.filter((q) => answers[q.id]).length,
    total: allQuestions.length,
    domainScores,
    threatExposure,
    gaps,
  };
}

/** Sample answers for the fictional demo company, so the results view can be shown instantly. */
export const demoAnswers: Answers = {
  "mfa-admin": "partial",
  "mfa-all": "partial",
  offboarding: "no",
  "least-privilege": "partial",
  patching: "no",
  edr: "yes",
  "disk-encryption": "partial",
  usb: "no",
  "public-storage": "no",
  "cloud-logging": "yes",
  firewall: "partial",
  segmentation: "no",
  training: "yes",
  "phish-sim": "yes",
  "helpdesk-verify": "unsure",
  backups: "partial",
  "restore-test": "no",
  "data-classification": "partial",
  "ir-plan": "yes",
};
