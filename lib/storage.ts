// Browser-only persistence for the demo (no database yet).
import { allQuestions, type Answers } from "./assessment";

// Storage keys keep the old "risklens." prefix so data saved before the rename still loads.
export const ASSESSMENT_KEY = "risklens.assessment.v1";
export const PROFILE_KEY = "risklens.profile.v1";
export const HISTORY_KEY = "risklens.history.v1";

export type ScorePoint = { date: string; score: number };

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

export function readHistory(): ScorePoint[] {
  return readJson<ScorePoint[]>(HISTORY_KEY) ?? [];
}

/** Record today's score once the assessment is fully answered (one point per day, latest wins). */
export function recordScore(answers: Answers, score: number) {
  if (!allQuestions.every((q) => answers[q.id])) return;
  const today = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
  const history = readHistory().filter((p) => p.date !== today);
  history.push({ date: today, score });
  history.sort((a, b) => a.date.localeCompare(b.date));
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-24)));
}
