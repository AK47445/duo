"use client";

// Small animated illustrations for the landing page feature rows. They play once on scroll-in.

import { useEffect, useState } from "react";
import { useInView } from "./useInView";
import { demoAnswers, scoreAssessment } from "@/lib/assessment";
import { defaultProfile, expectedLosses } from "@/lib/financial";

// Same demo company, same engine as the live dashboard, so every number on the page agrees.
const demo = scoreAssessment(demoAnswers);
const demoLoss = expectedLosses(demoAnswers, defaultProfile);
const domainLines = [...demo.domainScores]
  .sort((a, b) => b.score - a.score)
  .slice(0, 3)
  .map((d) => `${d.name} ${d.score}`);
const fmtK = (v: number) => (v >= 1_000_000 ? `$${(v / 1_000_000).toFixed(1)}M` : `$${Math.round(v / 1000)}K`);

/** Counts from 0 to `to` once `start` is true. */
function useCountUp(to: number, start: boolean, ms = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, start, ms]);
  return n;
}

const frame = "relative rounded-2xl border border-ink/10 bg-surface p-7 shadow-[0_30px_60px_-40px_rgb(0_0_0/0.3)]";

export function ScoreVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const score = useCountUp(demo.score, inView);
  const r = 64;
  const c = 2 * Math.PI * r;
  return (
    <div ref={ref} className={`${frame} flex items-center gap-8`}>
      <svg viewBox="0 0 160 160" className="h-40 w-40 shrink-0 -rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--color-sunken)" strokeWidth="12" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
        />
      </svg>
      <div>
        <p className="text-[12.5px] font-medium text-ink/50">Security score</p>
        <p className="mt-1 font-display text-6xl leading-none font-bold tracking-[-0.04em] tabular-nums">{score}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-ink/60">
          {domainLines.map((t, i) => (
            <li
              key={t}
              className={inView ? "animate-rise" : "opacity-0"}
              style={{ animationDelay: `${600 + i * 150}ms` }}
            >
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Count of risks per cell, rows from impact 5 (top) to 1.
const heat = [
  [0, 1, 0, 2, 1],
  [0, 0, 1, 1, 1],
  [1, 0, 2, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 0, 0, 0, 0],
];
const cellColor = (l: number, i: number) => {
  const s = l * i;
  return s >= 15 ? "bg-accent text-white" : s >= 10 ? "bg-heat-high" : s >= 5 ? "bg-heat-med" : "bg-heat-low";
};

export function HeatmapVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={frame}>
      <p className="text-[12.5px] font-medium text-ink/50">Risk heatmap</p>
      <div className="mt-4 grid w-fit grid-cols-5 gap-1.5">
        {heat.map((row, ri) =>
          row.map((count, li) => {
            const impact = 5 - ri;
            const likelihood = li + 1;
            const critical = likelihood * impact >= 15 && count > 0;
            return (
              <span
                key={`${ri}-${li}`}
                className={`flex h-11 w-11 items-center justify-center rounded-md text-sm font-semibold ${cellColor(likelihood, impact)} ${
                  inView ? "animate-pop" : "opacity-0"
                }`}
                style={{
                  animationDelay: critical ? undefined : `${(ri + li) * 60}ms`,
                  animation: critical && inView ? `pop .45s ${(ri + li) * 60}ms both, ping-soft 1.8s ${1000 + li * 200}ms ease-out infinite` : undefined,
                }}
              >
                {count || ""}
              </span>
            );
          })
        )}
      </div>
      <p className="mt-3 text-xs text-ink/40">Likelihood → · Impact ↑</p>
    </div>
  );
}

const losses = demoLoss.rows.map((r) => ({ name: r.threat, v: r.ale }));
const maxLoss = Math.max(...losses.map((l) => l.v));

export function LossVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const total = useCountUp(Math.round(demoLoss.total / 1000), inView, 1600);
  return (
    <div ref={ref} className={frame}>
      <p className="text-[12.5px] font-medium text-ink/50">Expected annual loss</p>
      <p className="mt-1 font-display text-5xl font-bold tracking-[-0.04em] text-accent tabular-nums">
        {total >= 1000 ? `$${(total / 1000).toFixed(1)}M` : `$${total}K`}
      </p>
      <ul className="mt-5 space-y-2.5">
        {losses.map((l, i) => (
          <li key={l.name} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="text-ink/70">{l.name}</span>
            <span className="h-2 rounded-full bg-sunken">
              <span
                className={`block h-2 origin-left rounded-full bg-ink ${inView ? "animate-grow" : "scale-x-0"}`}
                style={{ width: `${(l.v / maxLoss) * 100}%`, animationDelay: `${200 + i * 120}ms` }}
              />
            </span>
            <span className="text-right text-xs text-ink/45 tabular-nums">{fmtK(l.v)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const chat = [
  { from: "user", text: "What should we fix first?" },
  {
    from: "ai",
    text: "Block public access on your cloud storage. It removes about $357K a year in expected loss for roughly $3K.",
  },
  { from: "user", text: "Are we ready for SOC 2?" },
];

export function ChatVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || shown > chat.length) return;
    const id = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 300 : 1300);
    return () => clearTimeout(id);
  }, [inView, shown]);

  return (
    <div ref={ref} className={`${frame} min-h-[268px]`}>
      <p className="text-[12.5px] font-medium text-ink/50">AI consultant</p>
      <div className="mt-4 space-y-2.5 text-sm">
        {chat.slice(0, shown).map((m, i) => (
          <p
            key={i}
            className={`animate-rise max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed ${
              m.from === "user" ? "ml-auto rounded-br-md bg-ink text-paper" : "rounded-bl-md bg-paper text-ink/80"
            }`}
          >
            {m.text}
          </p>
        ))}
        {shown > chat.length - 1 && (
          <span className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-paper px-4 py-3.5">
            {[0, 1, 2].map((d) => (
              <span key={d} className="animate-blink h-1.5 w-1.5 rounded-full bg-ink/50" style={{ animationDelay: `${d * 180}ms` }} />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
