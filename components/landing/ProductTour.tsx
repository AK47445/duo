"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useState } from "react";
import dashboard from "@/public/screens/dashboard.png";
import assessment from "@/public/screens/assessment.png";
import financial from "@/public/screens/financial.png";
import register from "@/public/screens/register.png";
import compliance from "@/public/screens/compliance.png";
import reports from "@/public/screens/reports.png";
import { useInView } from "./useInView";

const slides: { id: string; label: string; path: string; text: string; img: StaticImageData }[] = [
  { id: "dashboard", label: "Overview", path: "/dashboard", text: "Score, yearly exposure and the next three fixes on one screen.", img: dashboard },
  { id: "assessment", label: "Assessment", path: "/assessment", text: "19 plain-English questions across five areas, weighted by how critical each control is.", img: assessment },
  { id: "financial", label: "Financials", path: "/financial", text: "Every threat priced in dollars, and which fixes pay for themselves.", img: financial },
  { id: "register", label: "Risk register", path: "/register", text: "Each risk with an owner, a status and a place on the heatmap.", img: register },
  { id: "compliance", label: "Compliance", path: "/compliance", text: "How far the answers get you toward NIST CSF, ISO 27001 and SOC 2.", img: compliance },
  { id: "reports", label: "Reports", path: "/reports", text: "A board-ready report, saved as a PDF in one click.", img: reports },
];

const SLIDE_MS = 5500;

export default function ProductTour() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>(0.2);
  const running = inView && !paused;

  // Advance on a timer while visible; the progress bar's animation runs on the same clock.
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [active, running]);

  const slide = slides[active];

  return (
    <div ref={ref} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="flex gap-1 overflow-x-auto border-b border-black/10" role="tablist">
        {slides.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`relative shrink-0 px-4 pt-2 pb-3 text-[15px] transition-colors ${
              i === active ? "text-[#161615]" : "text-black/45 hover:text-black/75"
            }`}
          >
            {s.label}
            <span className="absolute inset-x-0 -bottom-px h-0.5 overflow-hidden bg-transparent">
              {i === active && (
                <span
                  key={`${active}-${running}`}
                  className="block h-full origin-left bg-[#d4472b]"
                  style={{
                    animation: running ? `grow ${SLIDE_MS}ms linear both` : "none",
                    transform: running ? undefined : "scaleX(1)",
                  }}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_2.4fr]">
        <div key={slide.id} className="animate-rise lg:pt-6">
          <p className="font-display text-sm font-bold text-[#d4472b] tabular-nums">
            {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </p>
          <h3 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em]">{slide.label}</h3>
          <p className="mt-3 text-lg leading-relaxed text-black/65">{slide.text}</p>
          <a href={slide.path} className="mt-6 inline-flex border-b border-black/30 pb-0.5 font-medium hover:border-black">
            Open it live →
          </a>
        </div>

        {/* Browser frame */}
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_40px_80px_-40px_rgba(22,22,21,0.35)]">
          <div className="flex items-center gap-3 border-b border-black/10 bg-[#f7f6f3] px-4 py-2.5">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
            </span>
            <span className="flex-1 truncate rounded-md bg-white px-3 py-1 text-center text-xs text-black/45">
              risklens.ai{slide.path}
            </span>
          </div>
          <div className="relative aspect-[1440/900] bg-[#f3f2ee]">
            {slides.map((s, i) => (
              <Image
                key={s.id}
                src={s.img}
                alt={`RiskLens ${s.label} screen`}
                placeholder="blur"
                sizes="(min-width: 1024px) 760px, 100vw"
                className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-700 ${
                  i === active ? "scale-100 opacity-100" : "scale-[1.02] opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
