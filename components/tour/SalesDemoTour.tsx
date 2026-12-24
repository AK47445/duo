"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { exitPitch, pitchSteps, PITCH_ACTIVE_KEY, PITCH_STEP_KEY } from "@/lib/salesDemo";

function findTarget(name: string) {
  return document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
}

/**
 * Cross-page walkthrough for pitching Breachmeter to a prospect. Started from Settings ->
 * "Start pitch demo" (lib/salesDemo.ts), which loads an example company and lands here with
 * ?pitch=1. Unlike GuidedTour, a step can move to a different page, so progress lives in
 * localStorage instead of component state, and this renders from the app layout, not one page.
 */
export default function SalesDemoTour() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [i, setI] = useState<number | null>(null);
  const [box, setBox] = useState<DOMRect | null>(null);

  useEffect(() => {
    const active = params.get("pitch") === "1" || localStorage.getItem(PITCH_ACTIVE_KEY) === "1";
    if (!active) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage/the URL, not derivable from props
      setI(null);
      return;
    }
    const saved = Number(localStorage.getItem(PITCH_STEP_KEY));
    setI(Number.isFinite(saved) ? Math.min(Math.max(saved, 0), pitchSteps.length - 1) : 0);
  }, [params, pathname]);

  const goTo = useCallback(
    (next: number) => {
      const step = pitchSteps[next];
      localStorage.setItem(PITCH_STEP_KEY, String(next));
      setI(next);
      if (step.href !== pathname) router.push(`${step.href}?pitch=1`);
    },
    [pathname, router]
  );

  const end = useCallback(() => {
    setI(null);
    exitPitch(); // restores the browser's own data and does a full reload
  }, []);

  useLayoutEffect(() => {
    if (i === null) return;
    const el = findTarget(pitchSteps[i].target);
    if (!el) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the target isn't in the DOM yet after navigating
      setBox(null);
      return;
    }
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    let frame = 0;
    const track = () => {
      setBox(el.getBoundingClientRect());
      frame = requestAnimationFrame(track);
    };
    track();
    return () => cancelAnimationFrame(frame);
  }, [i, pathname]);

  if (i === null) return null;
  const step = pitchSteps[i];
  const pad = 8;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const cardW = Math.min(380, vw - 32);
  let top = vh / 2 - 110;
  let left = vw / 2 - cardW / 2;
  if (box) {
    left = Math.min(Math.max(16, box.left + box.width / 2 - cardW / 2), vw - cardW - 16);
    top = box.bottom + pad + 240 < vh ? box.bottom + pad + 12 : Math.max(16, vh - 256);
  }

  return (
    <div className="fixed inset-0 z-[70] print:hidden" role="dialog" aria-modal="true" aria-labelledby="pitch-title">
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
      <div
        className="absolute rounded-xl border border-line bg-surface p-5 shadow-2xl transition-all duration-300"
        style={{ top, left, width: cardW }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-accent tabular-nums">
            Pitch demo · {i + 1} of {pitchSteps.length}
          </p>
          <button onClick={end} className="-mt-1 -mr-1 rounded p-1 text-faint hover:text-ink" aria-label="End pitch demo">
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 id="pitch-title" className="mt-1 font-display text-lg font-bold tracking-[-0.02em] text-ink">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">&ldquo;{step.talk}&rdquo;</p>
        <div className="mt-4 flex items-center gap-3">
          {i > 0 && (
            <button onClick={() => goTo(i - 1)} className="text-sm text-muted hover:text-ink">
              Back
            </button>
          )}
          <span className="ml-auto flex gap-1" aria-hidden>
            {pitchSteps.map((_, k) => (
              <span key={k} className={`h-1.5 w-1.5 rounded-full ${k === i ? "bg-ink" : "bg-line-strong"}`} />
            ))}
          </span>
          <button
            autoFocus
            onClick={() => (i === pitchSteps.length - 1 ? end() : goTo(i + 1))}
            className="rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-paper hover:bg-ink/85"
          >
            {i === pitchSteps.length - 1 ? "End" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
