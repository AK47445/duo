"use client";

import Link from "next/link";
import { CloudOff, LogIn } from "lucide-react";
import { useAuth, type SyncStatus } from "./AuthProvider";

const dot: Record<SyncStatus, string> = {
  off: "bg-faint",
  loading: "bg-faint animate-pulse",
  syncing: "bg-amber-500 animate-pulse",
  synced: "bg-emerald-600",
  error: "bg-accent",
};

const label: Record<SyncStatus, string> = {
  off: "Not synced",
  loading: "Connecting…",
  syncing: "Syncing…",
  synced: "Synced",
  error: "Sync failed",
};

/** Bottom-of-sidebar account status: sign-in link, or who is signed in and whether data is saved. */
export default function AccountChip({ collapsed }: { collapsed: boolean }) {
  const { configured, user, status, workspaces, activeWorkspaceId } = useAuth();
  const company = workspaces.length > 1 ? workspaces.find((w) => w.id === activeWorkspaceId)?.name : undefined;

  // Live site with accounts switched off: say where the data lives instead of offering a sign-in that can't work.
  if (!configured && process.env.NODE_ENV !== "development") {
    return (
      <div
        title={collapsed ? "Saved in this browser" : undefined}
        className="mx-3 flex items-center gap-3 rounded-md border border-line px-2.5 py-2 text-[13px] text-ink-2"
      >
        <CloudOff className="h-4 w-4 shrink-0 text-faint" />
        {!collapsed && (
          <span className="leading-tight">
            Saved in this browser
            <span className="block text-[11px] text-faint">Accounts coming soon</span>
          </span>
        )}
      </div>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        title={collapsed ? "Sign in to sync" : undefined}
        className="mx-3 flex items-center gap-3 rounded-md border border-line bg-surface px-2.5 py-2 text-[13px] text-ink-2 hover:border-line-strong hover:text-ink"
      >
        {configured ? <LogIn className="h-4 w-4 shrink-0" /> : <CloudOff className="h-4 w-4 shrink-0 text-faint" />}
        {!collapsed && (
          <span className="leading-tight">
            Sign in to sync
            <span className="block text-[11px] text-faint">{configured ? "Demo data in this browser" : "Demo mode"}</span>
          </span>
        )}
      </Link>
    );
  }

  const email = user.email ?? "Account";
  return (
    <Link
      href="/settings#account"
      title={collapsed ? [company, email, label[status]].filter(Boolean).join(" · ") : undefined}
      className="mx-3 flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] hover:bg-sunken"
    >
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink font-display text-[11px] font-bold text-paper uppercase">
        {email[0]}
        <span className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-paper ${dot[status]}`} />
      </span>
      {!collapsed && (
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-ink">{company ?? email}</span>
          <span className="block text-[11px] text-faint">{label[status]}</span>
        </span>
      )}
    </Link>
  );
}
