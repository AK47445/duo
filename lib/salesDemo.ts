"use client";

// Scripted cross-page walkthrough for pitching Breachmeter to a prospect: loads an example
// company, then narrates a handful of stops across the real pages, not just the dashboard.
// Started from Settings -> "Start pitch demo" (components/settings/SettingsPanel.tsx) and run
// by components/tour/SalesDemoTour.tsx.

import { withBase } from "./basePath";
import { applySnapshot, readSnapshot, type Snapshot } from "./cloudSync";

export type PitchStep = {
  href: string; // page path, without the basePath — next/link and router.push add that themselves
  target: string; // data-tour attribute to spotlight
  title: string;
  talk: string; // what the presenter says, in their own words to the prospect
};

/** A believable mid-market prospect: a solid score that still hides a big dollar exposure. */
export const PITCH_EXAMPLE_FILE = "northwind-saas.json";

export const pitchSteps: PitchStep[] = [
  {
    href: "/dashboard",
    target: "kpis",
    title: "Open with the number that matters to them",
    talk: "This is Northwind, a SaaS company much like yours. One assessment turns into a security score, a dollar figure for what a breach could cost, and what's still missing.",
  },
  {
    href: "/dashboard",
    target: "threats",
    title: "Show which threats they're exposed to",
    talk: "A decent score can still hide a big exposure — 900,000 customer records mean even their best-covered threats carry real dollars.",
  },
  {
    href: "/dashboard",
    target: "fixes",
    title: "Pivot to what to do about it",
    talk: "Every fix is ranked by return: how much yearly loss it removes for the money. This is the slide that gets budget approved.",
  },
  {
    href: "/financial",
    target: "pitch-financial",
    title: "Let them tune the numbers themselves",
    talk: "Drop in their real revenue, headcount and record count, and every number on this page recalculates live.",
  },
  {
    href: "/register",
    target: "pitch-register",
    title: "This is the thing they'll actually use weekly",
    talk: "Risks get tracked here with an owner and a status, not left in a spreadsheet no one opens again.",
  },
  {
    href: "/compliance",
    target: "pitch-compliance",
    title: "Compliance comes along for free",
    talk: "The same assessment maps straight onto NIST, ISO 27001 and SOC 2 — useful next time an auditor or a customer's security questionnaire shows up.",
  },
  {
    href: "/reports",
    target: "pitch-reports",
    title: "Close with the board report",
    talk: "One click turns all of this into a PDF their board, or their biggest customer, can actually read.",
  },
];

export const PITCH_ACTIVE_KEY = "risklens.pitch.active";
export const PITCH_STEP_KEY = "risklens.pitch.step";
const PITCH_BACKUP_KEY = "risklens.pitch.backup";

/** Backs up this browser's own data, loads the example company, and marks the demo active. */
export async function startPitch() {
  localStorage.setItem(PITCH_BACKUP_KEY, JSON.stringify(readSnapshot()));
  const res = await fetch(withBase(`/examples/${PITCH_EXAMPLE_FILE}`));
  const parsed = (await res.json()) as { data?: Snapshot };
  applySnapshot(parsed.data ?? {});
  localStorage.setItem(PITCH_ACTIVE_KEY, "1");
  localStorage.setItem(PITCH_STEP_KEY, "0");
  // A full page load, like signing in or loading an example, so every provider re-reads it.
  window.location.href = withBase(`${pitchSteps[0].href}?pitch=1`);
}

/** Restores the browser's own data and turns the demo off. */
export function exitPitch() {
  const raw = localStorage.getItem(PITCH_BACKUP_KEY);
  applySnapshot(raw ? (JSON.parse(raw) as Snapshot) : {});
  localStorage.removeItem(PITCH_BACKUP_KEY);
  localStorage.removeItem(PITCH_ACTIVE_KEY);
  localStorage.removeItem(PITCH_STEP_KEY);
  window.location.href = withBase("/dashboard");
}
