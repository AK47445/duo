"use client";

import { withBase } from "@/lib/basePath";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import {
  applySnapshot,
  clearLocalData,
  fingerprint,
  isEmpty,
  readSnapshot,
} from "@/lib/cloudSync";
import {
  createWorkspace,
  deleteWorkspace,
  ensureWorkspace,
  pullWorkspace,
  pushWorkspace,
  readActiveWorkspaceId,
  renameWorkspace,
  writeActiveWorkspaceId,
  type CompanyWorkspace,
} from "@/lib/companyWorkspaces";

export type SyncStatus = "off" | "loading" | "syncing" | "synced" | "error";

type AuthState = {
  configured: boolean;
  user: User | null;
  status: SyncStatus;
  lastSynced: Date | null;
  error: string | null;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  /** Companies under this account, and which one this browser has open. Empty until signed in. */
  workspaces: CompanyWorkspace[];
  activeWorkspaceId: string | null;
  switchWorkspace: (id: string) => Promise<void>;
  createCompany: (name: string) => Promise<void>;
  renameCompany: (id: string, name: string) => Promise<void>;
  deleteCompany: (id: string) => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}

const PUSH_EVERY_MS = 4000;
const APPLIED_KEY = "risklens.sync.applied"; // sessionStorage: "<userId>:<workspaceId>" already loaded this tab

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<SyncStatus>(supabaseConfigured ? "loading" : "off");
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<CompanyWorkspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
  const lastPushed = useRef<string | null>(null); // fingerprint of what the cloud holds
  const syncedUser = useRef<string | null>(null);
  const activeIdRef = useRef<string | null>(null); // for the push interval, which must not close over a stale id
  useEffect(() => {
    activeIdRef.current = activeWorkspaceId;
  }, [activeWorkspaceId]);

  /** First sync after sign-in: the active company's saved data wins; a brand-new account takes this browser's data. */
  const initialSync = useCallback(async (u: User) => {
    const db = getSupabase();
    if (!db || syncedUser.current === u.id) return;
    syncedUser.current = u.id;
    setStatus("syncing");
    try {
      const list = await ensureWorkspace(db, u.id);
      setWorkspaces(list);
      const saved = readActiveWorkspaceId(u.id);
      const activeId = (saved && list.some((w) => w.id === saved) ? saved : list[0].id) as string;
      writeActiveWorkspaceId(u.id, activeId);
      setActiveWorkspaceId(activeId);

      const cloud = await pullWorkspace(db, activeId);
      const local = readSnapshot();
      const appliedTag = `${u.id}:${activeId}`;
      const alreadyApplied = sessionStorage.getItem(APPLIED_KEY) === appliedTag;
      if (cloud && !isEmpty(cloud) && !alreadyApplied) {
        lastPushed.current = fingerprint(cloud);
        if (fingerprint(cloud) !== fingerprint(local)) {
          applySnapshot(cloud);
          // Reload once so pages re-read the account's data. The flag stops a loop if a page
          // writes defaults on load; after that, normal syncing uploads those changes.
          sessionStorage.setItem(APPLIED_KEY, appliedTag);
          window.location.reload();
          return;
        }
        sessionStorage.setItem(APPLIED_KEY, appliedTag);
      } else if (alreadyApplied && cloud) {
        lastPushed.current = fingerprint(cloud); // the interval uploads any differences
      } else {
        await pushWorkspace(db, activeId, local);
        lastPushed.current = fingerprint(local);
      }
      setLastSynced(new Date());
      setError(null);
      setStatus("synced");
    } catch (e) {
      syncedUser.current = null;
      setError((e as Error).message);
      setStatus("error");
    }
  }, []);

  const push = useCallback(async () => {
    const db = getSupabase();
    const activeId = activeIdRef.current;
    if (!db || !user || syncedUser.current !== user.id || !activeId) return;
    const snap = readSnapshot();
    const fp = fingerprint(snap);
    if (fp === lastPushed.current) return;
    setStatus("syncing");
    try {
      await pushWorkspace(db, activeId, snap);
      lastPushed.current = fp;
      setLastSynced(new Date());
      setError(null);
      setStatus("synced");
    } catch (e) {
      setError((e as Error).message);
      setStatus("error");
    }
  }, [user]);

  /** Pushes whatever is open now, then loads a different company into this browser. */
  const switchWorkspace = useCallback(
    async (id: string) => {
      const db = getSupabase();
      if (!db || !user || id === activeIdRef.current) return;
      await push();
      const cloud = await pullWorkspace(db, id);
      applySnapshot(cloud ?? {});
      writeActiveWorkspaceId(user.id, id);
      sessionStorage.setItem(APPLIED_KEY, `${user.id}:${id}`);
      // A full reload, like sign-in, so every page and provider re-reads the new company's data.
      window.location.reload();
    },
    [user, push]
  );

  const createCompany = useCallback(
    async (name: string) => {
      const db = getSupabase();
      if (!db || !user) return;
      const created = await createWorkspace(db, user.id, name.trim() || "New company");
      setWorkspaces((w) => [...w, created]);
      await switchWorkspace(created.id);
    },
    [user, switchWorkspace]
  );

  const renameCompany = useCallback(async (id: string, name: string) => {
    const db = getSupabase();
    if (!db) return;
    const clean = name.trim() || "Untitled company";
    await renameWorkspace(db, id, clean);
    setWorkspaces((w) => w.map((x) => (x.id === id ? { ...x, name: clean } : x)));
  }, []);

  const deleteCompany = useCallback(
    async (id: string) => {
      const db = getSupabase();
      if (!db || !user || workspaces.length <= 1) return; // always keep at least one company
      const remaining = workspaces.filter((w) => w.id !== id);
      if (id === activeWorkspaceId) await switchWorkspace(remaining[0].id);
      await deleteWorkspace(db, id);
      setWorkspaces(remaining);
    },
    [user, workspaces, activeWorkspaceId, switchWorkspace]
  );

  // Track the signed-in user.
  useEffect(() => {
    const db = getSupabase();
    if (!db) return;
    db.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      if (!data.session) setStatus("off");
    });
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        syncedUser.current = null;
        setWorkspaces([]);
        setActiveWorkspaceId(null);
        setStatus("off");
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Defer out of the auth callback so Supabase isn't called re-entrantly.
    if (user) setTimeout(() => initialSync(user), 0);
  }, [user, initialSync]);

  // Upload changes shortly after they happen, and when the tab is hidden or closed.
  useEffect(() => {
    if (!user) return;
    const id = setInterval(push, PUSH_EVERY_MS);
    const onHide = () => document.visibilityState === "hidden" && push();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [user, push]);

  const signOut = useCallback(async () => {
    const db = getSupabase();
    if (!db) return;
    await push(); // don't lose the last few seconds of changes
    await db.auth.signOut();
    // The data belongs to the account, so it shouldn't stay behind on a shared computer.
    clearLocalData();
    sessionStorage.removeItem(APPLIED_KEY);
    // A full page load (not router.push) so no account data survives in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(withBase("/"));
  }, [push]);

  return (
    <Ctx.Provider
      value={{
        configured: supabaseConfigured,
        user,
        status,
        lastSynced,
        error,
        signOut,
        syncNow: push,
        workspaces,
        activeWorkspaceId,
        switchWorkspace,
        createCompany,
        renameCompany,
        deleteCompany,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
