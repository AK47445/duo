// Compliance readiness: maps the assessment's controls to requirements in
// NIST CSF 2.0, ISO/IEC 27001:2022 (Annex A) and SOC 2 (Trust Services Criteria).
// This is a self-assessed readiness estimate over the subset of requirements the
// assessment tests. It is not an audit, a certification, or legal advice.

import { allQuestions, answerOptions, type Answer, type Answers } from "./assessment";

export type FrameworkId = "nist" | "iso" | "soc2";

export type Requirement = { id: string; name: string; group: string };

export type Framework = {
  id: FrameworkId;
  name: string;
  short: string;
  description: string;
  requirements: Requirement[];
};

export const frameworks: Framework[] = [
  {
    id: "nist",
    name: "NIST Cybersecurity Framework 2.0",
    short: "NIST CSF",
    description: "Voluntary US framework organized into Govern, Identify, Protect, Detect, Respond and Recover.",
    requirements: [
      { id: "ID.AM", name: "Asset Management", group: "Identify" },
      { id: "ID.RA", name: "Risk Assessment", group: "Identify" },
      { id: "PR.AA", name: "Identity Management, Authentication & Access Control", group: "Protect" },
      { id: "PR.AT", name: "Awareness & Training", group: "Protect" },
      { id: "PR.DS", name: "Data Security", group: "Protect" },
      { id: "PR.PS", name: "Platform Security", group: "Protect" },
      { id: "PR.IR", name: "Technology Infrastructure Resilience", group: "Protect" },
      { id: "DE.CM", name: "Continuous Monitoring", group: "Detect" },
      { id: "RS.MA", name: "Incident Management", group: "Respond" },
      { id: "RC.RP", name: "Incident Recovery Plan Execution", group: "Recover" },
    ],
  },
  {
    id: "iso",
    name: "ISO/IEC 27001:2022",
    short: "ISO 27001",
    description: "International standard for an information security management system. Mapped to Annex A controls.",
    requirements: [
      { id: "5.9", name: "Inventory of information and other associated assets", group: "Organizational" },
      { id: "5.12", name: "Classification of information", group: "Organizational" },
      { id: "5.15", name: "Access control", group: "Organizational" },
      { id: "5.16", name: "Identity management", group: "Organizational" },
      { id: "5.17", name: "Authentication information", group: "Organizational" },
      { id: "5.18", name: "Access rights", group: "Organizational" },
      { id: "5.23", name: "Information security for use of cloud services", group: "Organizational" },
      { id: "5.24", name: "Incident management planning and preparation", group: "Organizational" },
      { id: "5.26", name: "Response to information security incidents", group: "Organizational" },
      { id: "5.29", name: "Information security during disruption", group: "Organizational" },
      { id: "6.3", name: "Information security awareness, education and training", group: "People" },
      { id: "6.5", name: "Responsibilities after termination or change of employment", group: "People" },
      { id: "7.10", name: "Storage media", group: "Physical" },
      { id: "8.1", name: "User endpoint devices", group: "Technological" },
      { id: "8.2", name: "Privileged access rights", group: "Technological" },
      { id: "8.5", name: "Secure authentication", group: "Technological" },
      { id: "8.7", name: "Protection against malware", group: "Technological" },
      { id: "8.8", name: "Management of technical vulnerabilities", group: "Technological" },
      { id: "8.9", name: "Configuration management", group: "Technological" },
      { id: "8.12", name: "Data leakage prevention", group: "Technological" },
      { id: "8.13", name: "Information backup", group: "Technological" },
      { id: "8.15", name: "Logging", group: "Technological" },
      { id: "8.16", name: "Monitoring activities", group: "Technological" },
      { id: "8.20", name: "Networks security", group: "Technological" },
      { id: "8.22", name: "Segregation of networks", group: "Technological" },
      { id: "8.24", name: "Use of cryptography", group: "Technological" },
    ],
  },
  {
    id: "soc2",
    name: "SOC 2 (Trust Services Criteria)",
    short: "SOC 2",
    description: "AICPA criteria used in SOC 2 audits. Common Criteria (Security) plus Availability and Confidentiality.",
    requirements: [
      { id: "CC1.4", name: "Commitment to competence (training)", group: "Control environment" },
      { id: "CC2.2", name: "Internal communication of security responsibilities", group: "Communication" },
      { id: "CC6.1", name: "Logical access security", group: "Logical & physical access" },
      { id: "CC6.2", name: "User registration and removal", group: "Logical & physical access" },
      { id: "CC6.3", name: "Role-based access and least privilege", group: "Logical & physical access" },
      { id: "CC6.6", name: "Protection against threats from outside the system boundary", group: "Logical & physical access" },
      { id: "CC6.7", name: "Restricting data transmission and removal", group: "Logical & physical access" },
      { id: "CC6.8", name: "Preventing and detecting malicious software", group: "Logical & physical access" },
      { id: "CC7.1", name: "Detecting vulnerabilities and configuration changes", group: "System operations" },
      { id: "CC7.2", name: "Monitoring for anomalies", group: "System operations" },
      { id: "CC7.3", name: "Evaluating security events", group: "System operations" },
      { id: "CC7.4", name: "Responding to security incidents", group: "System operations" },
      { id: "A1.2", name: "Backup and recovery infrastructure", group: "Availability" },
      { id: "A1.3", name: "Testing recovery plan procedures", group: "Availability" },
      { id: "C1.1", name: "Identifying and maintaining confidential information", group: "Confidentiality" },
    ],
  },
];

/** Which framework requirements each assessment control provides evidence for. */
export const controlMap: Record<string, Record<FrameworkId, string[]>> = {
  "mfa-admin": { nist: ["PR.AA"], iso: ["8.2", "8.5"], soc2: ["CC6.1"] },
  "mfa-all": { nist: ["PR.AA"], iso: ["8.5", "5.17"], soc2: ["CC6.1"] },
  offboarding: { nist: ["PR.AA"], iso: ["6.5", "5.18"], soc2: ["CC6.2"] },
  "least-privilege": { nist: ["PR.AA"], iso: ["5.15", "5.18", "8.2"], soc2: ["CC6.3"] },
  patching: { nist: ["PR.PS", "ID.RA"], iso: ["8.8"], soc2: ["CC7.1"] },
  edr: { nist: ["PR.PS", "DE.CM"], iso: ["8.7", "8.1"], soc2: ["CC6.8"] },
  "disk-encryption": { nist: ["PR.DS"], iso: ["8.24", "8.1"], soc2: ["CC6.7"] },
  usb: { nist: ["PR.DS"], iso: ["7.10", "8.12"], soc2: ["CC6.7"] },
  "public-storage": { nist: ["PR.PS", "PR.DS"], iso: ["5.23", "8.9"], soc2: ["CC6.1"] },
  "cloud-logging": { nist: ["DE.CM", "PR.PS"], iso: ["8.15", "8.16"], soc2: ["CC7.2"] },
  firewall: { nist: ["PR.IR"], iso: ["8.20"], soc2: ["CC6.6"] },
  segmentation: { nist: ["PR.IR"], iso: ["8.22"], soc2: ["CC6.6"] },
  training: { nist: ["PR.AT"], iso: ["6.3"], soc2: ["CC1.4", "CC2.2"] },
  "phish-sim": { nist: ["PR.AT"], iso: ["6.3"], soc2: ["CC2.2"] },
  "helpdesk-verify": { nist: ["PR.AA"], iso: ["5.16", "5.17"], soc2: ["CC6.1"] },
  backups: { nist: ["PR.DS", "RC.RP"], iso: ["8.13"], soc2: ["A1.2"] },
  "restore-test": { nist: ["RC.RP"], iso: ["8.13", "5.29"], soc2: ["A1.3"] },
  "data-classification": { nist: ["ID.AM"], iso: ["5.9", "5.12"], soc2: ["C1.1"] },
  "ir-plan": { nist: ["RS.MA"], iso: ["5.24", "5.26"], soc2: ["CC7.3", "CC7.4"] },
};

export type ReqStatus = "Met" | "Partial" | "Gap";

export type Evidence = { id: string; text: string; answer: Answer | undefined; fix: string };

export type RequirementResult = Requirement & {
  readiness: number; // 0-100
  status: ReqStatus;
  evidence: Evidence[];
};

export type FrameworkResult = {
  framework: Framework;
  readiness: number; // 0-100
  met: number;
  partial: number;
  gaps: number;
  requirements: RequirementResult[];
};

const credit = (a: Answer | undefined) => answerOptions.find((o) => o.value === a)?.credit ?? 0;

export function assessCompliance(answers: Answers): FrameworkResult[] {
  return frameworks.map((fw) => {
    const requirements: RequirementResult[] = fw.requirements.map((req) => {
      const controls = allQuestions.filter((q) => controlMap[q.id]?.[fw.id].includes(req.id));
      const total = controls.reduce((s, q) => s + q.weight, 0);
      const earned = controls.reduce((s, q) => s + q.weight * credit(answers[q.id]), 0);
      const readiness = total ? Math.round((earned / total) * 100) : 0;
      const status: ReqStatus = readiness >= 100 ? "Met" : readiness > 0 ? "Partial" : "Gap";
      return {
        ...req,
        readiness,
        status,
        evidence: controls.map((q) => ({ id: q.id, text: q.text, answer: answers[q.id], fix: q.fix })),
      };
    });
    const readiness = Math.round(requirements.reduce((s, r) => s + r.readiness, 0) / requirements.length);
    return {
      framework: fw,
      readiness,
      met: requirements.filter((r) => r.status === "Met").length,
      partial: requirements.filter((r) => r.status === "Partial").length,
      gaps: requirements.filter((r) => r.status === "Gap").length,
      requirements,
    };
  });
}
