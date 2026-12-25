"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useAuth } from "./AuthProvider";

/**
 * Quick switch between companies, right in the sidebar — switching shouldn't need a trip to
 * Settings. Settings > Companies still handles rename, add and delete.
 */
export default function CompanySwitcher({ collapsed }: { collapsed: boolean }) {
  const { workspaces, activeWorkspaceId, switchWorkspace } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (collapsed || workspaces.length <= 1) return null;
  const active = workspaces.find((w) => w.id === activeWorkspaceId);

  return (
    <div ref={ref} className="relative mx-3 mb-2">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex w-full items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-2 text-left text-[13px] text-ink hover:border-line-strong"
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden />
        <span className="min-w-0 flex-1 truncate font-medium">{active?.name}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="listbox" className="absolute inset-x-0 z-30 mt-1 overflow-hidden rounded-md border border-line bg-surface shadow-lg">
          {workspaces.map((w) => {
            const isActive = w.id === activeWorkspaceId;
            return (
              <button
                key={w.id}
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  setOpen(false);
                  if (!isActive) switchWorkspace(w.id);
                }}
                className={`flex w-full items-center gap-2 border-b border-line px-2.5 py-2 text-left text-[13px] last:border-b-0 hover:bg-sunken ${
                  isActive ? "font-medium text-ink" : "text-muted"
                }`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 ${isActive ? "" : "invisible"}`} aria-hidden />
                <span className="truncate">{w.name}</span>
              </button>
            );
          })}
          <Link
            href="/settings#account"
            onClick={() => setOpen(false)}
            className="block border-t border-line bg-sunken px-2.5 py-2 text-[12px] text-muted hover:text-ink"
          >
            Add, rename or delete &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
