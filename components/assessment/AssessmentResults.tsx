"use client";

import { Pencil, RotateCcw, AlertTriangle } from "lucide-react";
import { scoreAssessment, answerOptions, type Answers, type Rating } from "@/lib/assessment";

const ratingStyle: Record<Rating, { text: string; ring: string; label: string }> = {
  Low: { text: "text-emerald-700", ring: "var(--color-good)", label: "Low risk" },
  Moderate: { text: "text-yellow-700", ring: "var(--color-warn)", label: "Moderate risk" },
  High: { text: "text-orange-700", ring: "var(--color-high)", label: "High risk" },
  Critical: { text: "text-red-700", ring: "var(--color-accent)", label: "Critical risk" },
};

function exposureColor(e: number) {
  if (e >= 70) return "bg-accent";
  if (e >= 50) return "bg-high";
  if (e >= 30) return "bg-warn";
  return "bg-good";
}

function scoreColor(s: number) {
  if (s >= 85) return "bg-good";
  if (s >= 70) return "bg-warn";
  if (s >= 50) return "bg-high";
  return "bg-accent";
}

export default function AssessmentResults({
  answers,
  onEdit,
  onReset,
}: {
  answers: Answers;
  onEdit: () => void;
  onReset: () => void;
}) {
  const r = scoreAssessment(answers);
  const style = ratingStyle[r.rating];
  const circumference = 2 * Math.PI * 52;

  if (r.answered === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="text-ink-2">No answers yet.</p>
        <p className="mt-1 text-sm text-faint">Answer the questions, or fill in demo answers to preview the results.</p>
        <button onClick={onEdit} className="mt-5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">
          Start the assessment
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {r.answered < r.total && (
        <p className="flex items-center gap-2 rounded-lg border border-amber-600/25 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {r.total - r.answered} questions unanswered. Unanswered controls count as missing.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Score gauge */}
        <div className="card flex flex-col items-center p-6 text-center">
          <p className="text-sm text-muted">Security score</p>
          <div className="relative mt-3 h-40 w-40">
          <svg viewBox="0 0 120 120" className="h-40 w-40 -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-sunken)" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={style.ring}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - r.score / 100)}
              className="transition-[stroke-dashoffset] duration-700"
            />
          </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-4xl font-semibold text-ink tabular-nums">{r.score}</p>
              <p className="text-xs text-faint">out of 100</p>
            </div>
          </div>
          <p className={`mt-3 font-medium ${style.text}`}>{style.label}</p>
          <div className="mt-4 flex gap-2">
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs text-ink-2 hover:border-line-strong"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit answers
            </button>
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-faint hover:text-ink-2"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Start over
            </button>
          </div>
        </div>

        {/* Domain scores */}
        <div className="card p-6">
          <h2 className="section-title">Score by area</h2>
          <p className="mb-4 text-xs text-faint">Higher = better protected</p>
          <ul className="space-y-4">
            {r.domainScores.map((d) => (
              <li key={d.id}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-ink-2">{d.name}</span>
                  <span className="text-muted tabular-nums">{d.score}</span>
                </div>
                <div className="h-2 rounded-full bg-sunken">
                  <div className={`h-2 rounded-full ${scoreColor(d.score)}`} style={{ width: `${d.score}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Threat exposure */}
        <div className="card p-6">
          <h2 className="section-title">Threat exposure</h2>
          <p className="mb-4 text-xs text-faint">Higher = more exposed</p>
          <ul className="space-y-4">
            {r.threatExposure.map((t) => (
              <li key={t.threat}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-ink-2">{t.threat}</span>
                  <span className="text-muted tabular-nums">{t.exposure}/100</span>
                </div>
                <div className="h-2 rounded-full bg-sunken">
                  <div className={`h-2 rounded-full ${exposureColor(t.exposure)}`} style={{ width: `${t.exposure}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prioritized gaps */}
      <div className="card p-6">
        <h2 className="section-title">Top fixes, in priority order</h2>
        <p className="mb-5 text-xs text-faint">
          Ranked by how critical the control is, how much of it is missing, and how many threats it reduces.
        </p>
        {r.gaps.length === 0 ? (
          <p className="text-sm text-emerald-700">Every control is in place. Nice.</p>
        ) : (
          <ol className="space-y-3">
            {r.gaps.slice(0, 8).map((g, i) => (
              <li key={g.id} className="flex gap-4 rounded-lg border border-line bg-paper p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sunken text-sm text-ink-2 tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-ink">{g.fix}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-faint">
                    <span>{g.domain}</span>
                    <span>
                      Current answer:{" "}
                      <span className="text-muted">
                        {answerOptions.find((o) => o.value === g.answer)?.label ?? "Unanswered"}
                      </span>
                    </span>
                    {g.weight === 3 && <span className="text-red-700">Critical control</span>}
                    <span>Reduces: {g.mitigates.join(", ")}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
