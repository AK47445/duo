// Browser-only persistence for the demo (no database yet).
import type { Answers } from "./assessment";

export const ASSESSMENT_KEY = "risklens.assessment.v1";
export const PROFILE_KEY = "risklens.profile.v1";

export function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Answers from the assessment wizard, or null if nothing has been answered yet. */
export function readSavedAnswers(): Answers | null {
  const saved = readJson<{ answers?: Answers }>(ASSESSMENT_KEY);
  const answers = saved?.answers;
  return answers && Object.values(answers).some(Boolean) ? answers : null;
}
