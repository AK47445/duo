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
  pullSnapshot,
  pushSnapshot,
  readSnapshot,
} from "@/lib/cloudSync";

export type SyncStatus = "off" | "loading" | "syncing" | "synced" | "error";

type AuthState = {
  configured: boolean;
  user: User | null;
  status: SyncStatus;
  lastSynced: Date | null;
  error: string | null;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}

const PUSH_EVERY_MS = 4000;
const APPLIED_KEY = "risklens.sync.applied"; // sessionStorage: account data already loaded this tab

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<SyncStatus>(supabaseConfigured ? "loading" : "off");
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastPushed = useRef<string | null>(null); // fingerprint of what the cloud holds
  const syncedUser = useRef<string | null>(null);

  /** First sync after sign-in: the account's saved data wins; a brand-new account takes this browser's data. */
  const initialSync = useCallback(async (u: User) => {
    const db = getSupabase();
    if (!db || syncedUser.current === u.id) return;
    syncedUser.current = u.id;
    setStatus("syncing");
    try {
      const cloud = await pullSnapshot(db, u.id);
      const local = readSnapshot();
      const alreadyApplied = sessionStorage.getItem(APPLIED_KEY) === u.id;
      if (cloud && !isEmpty(cloud) && !alreadyApplied) {
        lastPushed.current = fingerprint(cloud);
        if (fingerprint(cloud) !== fingerprint(local)) {
          applySnapshot(cloud);
          // Reload once so pages re-read the account's data. The flag stops a loop if a page
          // writes defaults on load; after that, normal syncing uploads those changes.
          sessionStorage.setItem(APPLIED_KEY, u.id);
          window.location.reload();
          return;
        }
        sessionStorage.setItem(APPLIED_KEY, u.id);
      } else if (alreadyApplied && cloud) {
        lastPushed.current = fingerprint(cloud); // the interval uploads any differences
      } else {
        await pushSnapshot(db, u.id, local);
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
    if (!db || !user || syncedUser.current !== user.id) return;
    const snap = readSnapshot();
    const fp = fingerprint(snap);
    if (fp === lastPushed.current) return;
    setStatus("syncing");
    try {
      await pushSnapshot(db, user.id, snap);
      lastPushed.current = fp;
      setLastSynced(new Date());
      setError(null);
      setStatus("synced");
    } catch (e) {
      setError((e as Error).message);
      setStatus("error");
    }
  }, [user]);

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
      value={{ configured: supabaseConfigured, user, status, lastSynced, error, signOut, syncNow: push }}
    >
      {children}
    </Ctx.Provider>
  );
}
