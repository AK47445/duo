"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

type Step = { target: string; mobileTarget?: string; title: string; body: string };

const steps: Step[] = [
  {
    target: "kpis",
    title: "Four numbers that sum it up",
    body: "The security score out of 100, what attacks could cost per year, how many critical controls are missing, and how many controls are fully in place.",
  },
  {
    target: "threats",
    title: "Where you're exposed",
    body: "The trend shows your score each time the assessment is retaken. On the right, each threat is scored from 0 to 100. Higher means more exposed.",
  },
  {
    target: "fixes",
    title: "What to fix first",
    body: "Fixes are ranked by how much yearly loss they remove for the money. Full investment plan opens the financial model.",
  },
  {
    target: "heatmap",
    title: "Every risk on one grid",
    body: "Risks from the register, placed by likelihood and impact. Top right is the danger zone. Click a cell to see what's in it.",
  },
  {
    target: "nav",
    mobileTarget: "nav-mobile",
    title: "The rest of the workspace",
    body: "Take the assessment for your own company, track risks, see the dollars, check compliance and download a board report. How to use explains each page.",
  },
  {
    target: "consultant",
    title: "Ask about any of it",
    body: "The consultant answers from your own numbers: “What should we fix first?” or “Give me an executive summary.” It's on every page.",
  },
];

export const TOUR_DONE_KEY = "risklens.tour.done";

function findTarget(step: Step) {
  const mobile = window.matchMedia("(max-width: 1023px)").matches;
  const name = mobile && step.mobileTarget ? step.mobileTarget : step.target;
  return document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
}

/**
 * A short spotlight tour of the dashboard. Starts from the "Take the tour" button or /dashboard?tour=1.
 * First-time visitors get a small prompt instead of the tour starting on its own.
 */
export default function GuidedTour() {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState(false);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<DOMRect | null>(null);

  const finish = useCallback(() => {
    setOpen(false);
    setPrompt(false);
    try {
      localStorage.setItem(TOUR_DONE_KEY, "1");
    } catch {}
    if (params.get("tour")) router.replace("/dashboard", { scroll: false });
  }, [params, router]);

  // Start from ?tour=1, or offer it once to first-time visitors.
  useEffect(() => {
    const start = () => {
      setI(0);
      setOpen(true);
      setPrompt(false);
    };
    window.addEventListener("breachmeter:tour", start);
    let t: ReturnType<typeof setTimeout> | undefined;
    if (params.get("tour")) t = setTimeout(start, 400);
    else {
      let done = false;
      try {
        done = localStorage.getItem(TOUR_DONE_KEY) === "1";
      } catch {}
      if (!done) t = setTimeout(() => setPrompt(true), 1200);
    }
    return () => {
      window.removeEventListener("breachmeter:tour", start);
      if (t) clearTimeout(t);
    };
  }, [params]);

  // Keep the spotlight on the current target as it scrolls into place or the window resizes.
  useLayoutEffect(() => {
    if (!open) return;
    const el = findTarget(steps[i]);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    let frame = 0;
    const track = () => {
      setBox(el.getBoundingClientRect());
      frame = requestAnimationFrame(track);
    };
    track();
    return () => cancelAnimationFrame(frame);
  }, [open, i]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") setI((n) => Math.min(n + 1, steps.length - 1));
      if (e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finish]);

  if (prompt && !open) {
    return (
      <div className="fixed bottom-6 left-1/2 z-40 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 animate-rise rounded-xl border border-line bg-surface p-4 shadow-xl print:hidden lg:left-[calc(50%+7.5rem)]">
        <p className="font-medium text-ink">New here?</p>
        <p className="mt-1 text-sm text-muted">A one-minute tour of the dashboard, using the demo company.</p>
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={() => {
              setI(0);
              setOpen(true);
              setPrompt(false);
            }}
            className="rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-paper hover:bg-ink/85"
          >
            Take the tour
          </button>
          <button onClick={finish} className="text-sm text-muted hover:text-ink">
            No thanks
          </button>
        </div>
      </div>
    );
  }

  if (!open) return null;

  const step = steps[i];
  const pad = 8;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const cardW = Math.min(360, vw - 32);
  // Put the card below the target if there's room, otherwise above, otherwise over it.
  let top = vh / 2 - 100;
  let left = vw / 2 - cardW / 2;
  if (box) {
    left = Math.min(Math.max(16, box.left + box.width / 2 - cardW / 2), vw - cardW - 16);
    if (box.bottom + pad + 220 < vh) top = box.bottom + pad + 12;
    else if (box.top - pad - 220 > 0) top = box.top - pad - 12 - 200;
    else top = Math.max(16, vh - 236);
    // Tall targets like the sidebar: sit beside them instead.
    if (box.height > vh * 0.6 && box.right + cardW + 32 < vw) {
      left = box.right + 24;
      top = Math.max(16, Math.min(box.top + 40, vh - 236));
    }
  }

  return (
    <div className="fixed inset-0 z-[70] print:hidden" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {box && (
        <div
          className="pointer-events-none absolute rounded-xl ring-2 ring-accent transition-all duration-300"
          style={{
            top: box.top - pad,
            left: box.left - pad,
            width: box.width + pad * 2,
            height: box.height + pad * 2,
            boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.55)",
          }}
        />
      )}
      <button className="absolute inset-0 cursor-default" aria-label="Close tour" onClick={finish} tabIndex={-1} />
      <div
        className="absolute rounded-xl border border-line bg-surface p-5 shadow-2xl transition-all duration-300"
        style={{ top, left, width: cardW }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-accent tabular-nums">
            {i + 1} of {steps.length}
          </p>
          <button onClick={finish} className="-mt-1 -mr-1 rounded p-1 text-faint hover:text-ink" aria-label="End tour">
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 id="tour-title" className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-ink">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">{step.body}</p>
        <div className="mt-4 flex items-center gap-3">
          {i > 0 && (
            <button onClick={() => setI(i - 1)} className="text-sm text-muted hover:text-ink">
              Back
            </button>
          )}
          <span className="ml-auto flex gap-1" aria-hidden>
            {steps.map((_, k) => (
              <span key={k} className={`h-1.5 w-1.5 rounded-full ${k === i ? "bg-ink" : "bg-line-strong"}`} />
            ))}
          </span>
          <button
            autoFocus
            onClick={() => (i === steps.length - 1 ? finish() : setI(i + 1))}
            className="rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-paper hover:bg-ink/85"
          >
            {i === steps.length - 1 ? "Done" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
