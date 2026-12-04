"use client";

import { Pencil, RotateCcw, AlertTriangle } from "lucide-react";
import { scoreAssessment, answerOptions, type Answers, type Rating } from "@/lib/assessment";

const ratingStyle: Record<Rating, { text: string; ring: string; label: string }> = {
  Low: { text: "text-emerald-300", ring: "#10b981", label: "Low risk" },
  Moderate: { text: "text-yellow-300", ring: "#eab308", label: "Moderate risk" },
  High: { text: "text-orange-300", ring: "#f97316", label: "High risk" },
  Critical: { text: "text-red-300", ring: "#ef4444", label: "Critical risk" },
};

function exposureColor(e: number) {
  if (e >= 70) return "bg-red-500";
  if (e >= 50) return "bg-orange-500";
  if (e >= 30) return "bg-yellow-400";
  return "bg-emerald-500";
}

function scoreColor(s: number) {
  if (s >= 85) return "bg-emerald-500";
  if (s >= 70) return "bg-yellow-400";
  if (s >= 50) return "bg-orange-500";
  return "bg-red-500";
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
        <p className="text-slate-300">No answers yet.</p>
        <p className="mt-1 text-sm text-slate-500">Answer the questions, or fill in demo answers to preview the results.</p>
        <button onClick={onEdit} className="mt-5 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950">
          Start the assessment
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {r.answered < r.total && (
        <p className="flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {r.total - r.answered} questions unanswered. Unanswered controls count as missing.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Score gauge */}
        <div className="card flex flex-col items-center p-6 text-center">
          <p className="text-sm text-slate-400">Security score</p>
          <div className="relative mt-3 h-40 w-40">
          <svg viewBox="0 0 120 120" className="h-40 w-40 -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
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
              <p className="text-4xl font-semibold text-white tabular-nums">{r.score}</p>
              <p className="text-xs text-slate-500">out of 100</p>
            </div>
          </div>
          <p className={`mt-3 font-medium ${style.text}`}>{style.label}</p>
          <div className="mt-4 flex gap-2">
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:border-white/25"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit answers
            </button>
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Start over
            </button>
          </div>
        </div>

        {/* Domain scores */}
        <div className="card p-6">
          <h2 className="font-medium text-white">Score by area</h2>
          <p className="mb-4 text-xs text-slate-500">Higher = better protected</p>
          <ul className="space-y-4">
            {r.domainScores.map((d) => (
              <li key={d.id}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-slate-300">{d.name}</span>
                  <span className="text-slate-400 tabular-nums">{d.score}</span>
                </div>
                <div className="h-2 rounded-full bg-white/5">
                  <div className={`h-2 rounded-full ${scoreColor(d.score)}`} style={{ width: `${d.score}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Threat exposure */}
        <div className="card p-6">
          <h2 className="font-medium text-white">Threat exposure</h2>
          <p className="mb-4 text-xs text-slate-500">Higher = more exposed</p>
          <ul className="space-y-4">
            {r.threatExposure.map((t) => (
              <li key={t.threat}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-slate-300">{t.threat}</span>
                  <span className="text-slate-400 tabular-nums">{t.exposure}/100</span>
                </div>
                <div className="h-2 rounded-full bg-white/5">
                  <div className={`h-2 rounded-full ${exposureColor(t.exposure)}`} style={{ width: `${t.exposure}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prioritized gaps */}
      <div className="card p-6">
        <h2 className="font-medium text-white">Top fixes, in priority order</h2>
        <p className="mb-5 text-xs text-slate-500">
          Ranked by how critical the control is, how much of it is missing, and how many threats it reduces.
        </p>
        {r.gaps.length === 0 ? (
          <p className="text-sm text-emerald-300">Every control is in place. Nice.</p>
        ) : (
          <ol className="space-y-3">
            {r.gaps.slice(0, 8).map((g, i) => (
              <li key={g.id} className="flex gap-4 rounded-lg border border-white/10 bg-white/[0.02] p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm text-slate-300 tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-slate-200">{g.fix}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span>{g.domain}</span>
                    <span>
                      Current answer:{" "}
                      <span className="text-slate-400">
                        {answerOptions.find((o) => o.value === g.answer)?.label ?? "Unanswered"}
                      </span>
                    </span>
                    {g.weight === 3 && <span className="text-red-300">Critical control</span>}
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
