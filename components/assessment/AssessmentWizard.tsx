"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles, Check } from "lucide-react";
import {
  domains,
  answerOptions,
  allQuestions,
  demoAnswers,
  scoreAssessment,
  type Answers,
  type Answer,
} from "@/lib/assessment";
import { ASSESSMENT_KEY as STORAGE_KEY, recordScore } from "@/lib/storage";
import AssessmentResults from "./AssessmentResults";

export default function AssessmentWizard() {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0); // 0..domains.length-1 = questions, domains.length = results
  const [loaded, setLoaded] = useState(false);

  // Restore saved progress from this browser.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { answers: Answers; step: number };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage
        setAnswers(parsed.answers ?? {});
        setStep(Math.min(parsed.step ?? 0, domains.length));
      }
    } catch {
      // ignore corrupt storage
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, step }));
    recordScore(answers, scoreAssessment(answers).score);
  }, [answers, step, loaded]);

  const answeredCount = allQuestions.filter((q) => answers[q.id]).length;
  const progress = Math.round((answeredCount / allQuestions.length) * 100);
  const showResults = step >= domains.length;
  const domain = domains[Math.min(step, domains.length - 1)];
  const domainDone = domain.questions.every((q) => answers[q.id]);

  const setAnswer = (id: string, a: Answer) => setAnswers((prev) => ({ ...prev, [id]: a }));
  const go = (s: number) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const reset = () => {
    setAnswers({});
    go(0);
  };
  const loadDemo = () => {
    setAnswers(demoAnswers);
    go(domains.length);
  };

  if (!loaded) return <div className="card h-96 animate-pulse" />;

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-2">
          {domains.map((d, i) => {
            const done = d.questions.every((q) => answers[q.id]);
            const active = i === step;
            return (
              <button
                key={d.id}
                onClick={() => go(i)}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-cyan-500/15 text-cyan-300"
                    : done
                      ? "text-slate-300 hover:bg-white/5"
                      : "text-slate-500 hover:bg-white/5"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                    done ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                {d.name}
              </button>
            );
          })}
          <button
            onClick={() => go(domains.length)}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              showResults ? "bg-cyan-500/15 text-cyan-300" : "text-slate-500 hover:bg-white/5"
            }`}
          >
            Results
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1.5 flex-1 rounded-full bg-white/5">
            <div className="h-1.5 rounded-full bg-cyan-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {answeredCount}/{allQuestions.length} answered
          </span>
        </div>
      </div>

      {showResults ? (
        <AssessmentResults answers={answers} onEdit={() => go(0)} onReset={reset} />
      ) : (
        <>
          <div className="space-y-3">
            {domain.questions.map((q, qi) => (
              <div key={q.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Question {qi + 1} of {domain.questions.length}
                      {q.weight === 3 && <span className="ml-2 text-red-300">· Critical control</span>}
                    </p>
                    <p className="mt-1 font-medium text-white">{q.text}</p>
                    <p className="mt-1 text-sm text-slate-400">{q.help}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {answerOptions.map((o) => {
                    const selected = answers[q.id] === o.value;
                    return (
                      <button
                        key={o.value}
                        onClick={() => setAnswer(q.id, o.value)}
                        aria-pressed={selected}
                        className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
                          selected
                            ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                            : "border-white/10 text-slate-300 hover:border-white/25"
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={loadDemo}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-white/25"
              >
                <Sparkles className="h-4 w-4" /> Fill with demo answers
              </button>
              {answeredCount > 0 && (
                <button
                  onClick={reset}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-slate-500 hover:text-slate-300"
                >
                  <RotateCcw className="h-4 w-4" /> Start over
                </button>
              )}
            </div>
            <div className="flex gap-2">
              {step > 0 && (
                <button
                  onClick={() => go(step - 1)}
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-white/25"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              )}
              <button
                onClick={() => go(step + 1)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                  domainDone ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400" : "bg-white/10 text-slate-300 hover:bg-white/15"
                }`}
              >
                {step === domains.length - 1 ? "See results" : "Next"} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
