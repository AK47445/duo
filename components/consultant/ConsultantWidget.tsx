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

  if (pathname.startsWith("/consultant") || pathname.startsWith("/login")) return null;

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3 print:hidden">
      {open && (
        <div
          className="flex h-[min(600px,calc(100vh-7rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface font-body shadow-xl shadow-ink/10"
          role="dialog"
          aria-label="AI security consultant"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-ink" />
              <div className="leading-tight">
                <p className="text-sm font-medium text-ink">AI Consultant</p>
                <p className="text-[11px] text-faint">RiskLens AI</p>
              </div>
            </div>
            <div className="flex gap-1">
              <Link
                href="/consultant"
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-faint hover:bg-sunken hover:text-ink"
                aria-label="Open full page"
                title="Open full page"
              >
                <Maximize2 className="h-4 w-4" />
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-faint hover:bg-sunken hover:text-ink"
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
        data-tour="consultant"
        onClick={() => setOpen(!open)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-ink text-paper shadow-lg shadow-ink/20 transition hover:scale-105 hover:bg-ink/85"
        aria-label={open ? "Close AI consultant" : "Open AI consultant"}
        title="AI Consultant"
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
        {pending && !open && <span className="absolute top-1 right-1 h-3 w-3 animate-pulse rounded-full bg-surface" />}
      </button>
    </div>
  );
}
