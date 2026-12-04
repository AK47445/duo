"use client";

// Mirrors the browser's saved data to one row per user in Supabase.
// localStorage stays the working copy, so every page works the same signed in or not.

import type { SupabaseClient } from "@supabase/supabase-js";
import { ACTIVITY_KEY, REGISTER_KEY } from "./register";
import { ASSESSMENT_KEY, HISTORY_KEY, PROFILE_KEY } from "./storage";

export const SYNC_KEYS = [ASSESSMENT_KEY, HISTORY_KEY, PROFILE_KEY, REGISTER_KEY, ACTIVITY_KEY];

export type Snapshot = Record<string, unknown>;

export function readSnapshot(): Snapshot {
  const snap: Snapshot = {};
  for (const k of SYNC_KEYS) {
    const raw = localStorage.getItem(k);
    if (raw === null) continue;
    try {
      snap[k] = JSON.parse(raw);
    } catch {
      // skip a corrupt entry rather than uploading it
    }
  }
  return snap;
}

/** Replaces the saved data in this browser with a snapshot. Unknown keys are ignored. */
export function applySnapshot(snap: Snapshot) {
  for (const k of SYNC_KEYS) {
    if (k in snap) localStorage.setItem(k, JSON.stringify(snap[k]));
    else localStorage.removeItem(k);
  }
}

export function clearLocalData() {
  for (const k of SYNC_KEYS) localStorage.removeItem(k);
}

/** Stable string form, so two snapshots can be compared cheaply. */
export function fingerprint(snap: Snapshot) {
  return JSON.stringify(SYNC_KEYS.map((k) => snap[k] ?? null));
}

export const isEmpty = (snap: Snapshot) => Object.keys(snap).length === 0;

export async function pullSnapshot(db: SupabaseClient, userId: string): Promise<Snapshot | null> {
  const { data, error } = await db.from("workspaces").select("data").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return (data?.data as Snapshot | undefined) ?? null;
}

export async function pushSnapshot(db: SupabaseClient, userId: string, snap: Snapshot) {
  const { error } = await db
    .from("workspaces")
    .upsert({ user_id: userId, data: snap, updated_at: new Date().toISOString() });
  if (error) throw error;
}
