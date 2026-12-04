"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Bot, Maximize2, X } from "lucide-react";
import { useConsultant } from "./ConsultantProvider";
import ChatPanel from "./ChatPanel";

/** Floating consultant button + chat panel, shown on every page except the full consultant page. */
export default function ConsultantWidget() {
  const { open, setOpen, pending } = useConsultant();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (pathname.startsWith("/consultant")) return null;

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          className="flex h-[min(600px,calc(100vh-7rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b1426] font-sans shadow-2xl shadow-black/50"
          role="dialog"
          aria-label="AI security consultant"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-cyan-300" />
              <div className="leading-tight">
                <p className="text-sm font-medium text-white">AI Consultant</p>
                <p className="text-[11px] text-slate-500">RiskLens AI</p>
              </div>
            </div>
            <div className="flex gap-1">
              <Link
                href="/consultant"
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-white/5 hover:text-slate-200"
                aria-label="Open full page"
                title="Open full page"
              >
                <Maximize2 className="h-4 w-4" />
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-white/5 hover:text-slate-200"
                aria-label="Close consultant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <ChatPanel compact />
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:scale-105 hover:bg-cyan-400"
        aria-label={open ? "Close AI consultant" : "Open AI consultant"}
        title="AI Consultant"
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
        {pending && !open && <span className="absolute top-1 right-1 h-3 w-3 animate-pulse rounded-full bg-white" />}
      </button>
    </div>
  );
}
