"use client";

import { ACTIVITY_KEY, REGISTER_KEY } from "./register";
import { ASSESSMENT_KEY, HISTORY_KEY, PROFILE_KEY, readSavedAnswers } from "./storage";

export const WORKSPACE_KEYS = [ASSESSMENT_KEY, HISTORY_KEY, PROFILE_KEY, REGISTER_KEY, ACTIVITY_KEY];

/**
 * Loads a Breachmeter export (or one of the example companies) into this browser.
 * Asks before replacing anything the person entered themselves. Returns an error message, or null when loaded.
 */
export function loadWorkspaceFile(text: string, fileName: string): string | null {
  let parsed: { app?: string; example?: boolean; data?: Record<string, unknown> };
  try {
    parsed = JSON.parse(text);
  } catch {
    return `${fileName} isn't a valid JSON file`;
  }
  // "risklens-ai" files were exported before the rename and still load.
  if ((parsed.app !== "breachmeter" && parsed.app !== "risklens-ai") || !parsed.data) return `${fileName} isn't a Breachmeter export`;
  const entries = Object.entries(parsed.data).filter(([k]) => WORKSPACE_KEYS.includes(k));
  if (!entries.length) return `${fileName} has nothing to load`;

  const hasOwnData = readSavedAnswers() !== null || localStorage.getItem(PROFILE_KEY) !== null;
  if (hasOwnData && !window.confirm(`Replace the data saved in this browser with ${fileName}?`)) return "";

  for (const k of WORKSPACE_KEYS) localStorage.removeItem(k);
  for (const [k, v] of entries) localStorage.setItem(k, JSON.stringify(v));
  return null;
}
