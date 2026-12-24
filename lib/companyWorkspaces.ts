"use client";

// Multiple companies ("workspaces") under one signed-in account — e.g. a consultant or MSP
// tracking several clients. Each workspace is a full snapshot, same shape as lib/cloudSync's
// Snapshot, stored as one row in `company_workspaces`.

import type { SupabaseClient } from "@supabase/supabase-js";
import { pullSnapshot as pullLegacySnapshot, type Snapshot } from "./cloudSync";

export type CompanyWorkspace = { id: string; name: string; updatedAt: string };

const activeKey = (userId: string) => `risklens.activeWorkspace.${userId}`;

/** Which company this browser last had open, for this account. Null if none recorded yet. */
export function readActiveWorkspaceId(userId: string): string | null {
  try {
    return localStorage.getItem(activeKey(userId));
  } catch {
    return null;
  }
}

export function writeActiveWorkspaceId(userId: string, workspaceId: string) {
  try {
    localStorage.setItem(activeKey(userId), workspaceId);
  } catch {}
}

export async function listWorkspaces(db: SupabaseClient, userId: string): Promise<CompanyWorkspace[]> {
  const { data, error } = await db
    .from("company_workspaces")
    .select("id, name, updated_at")
    .eq("owner_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({ id: r.id as string, name: r.name as string, updatedAt: r.updated_at as string }));
}

export async function createWorkspace(
  db: SupabaseClient,
  userId: string,
  name: string,
  data: Snapshot = {}
): Promise<CompanyWorkspace> {
  const { data: row, error } = await db
    .from("company_workspaces")
    .insert({ owner_id: userId, name, data })
    .select("id, name, updated_at")
    .single();
  if (error) throw error;
  return { id: row.id as string, name: row.name as string, updatedAt: row.updated_at as string };
}

export async function renameWorkspace(db: SupabaseClient, workspaceId: string, name: string) {
  const { error } = await db.from("company_workspaces").update({ name }).eq("id", workspaceId);
  if (error) throw error;
}

export async function deleteWorkspace(db: SupabaseClient, workspaceId: string) {
  const { error } = await db.from("company_workspaces").delete().eq("id", workspaceId);
  if (error) throw error;
}

export async function pullWorkspace(db: SupabaseClient, workspaceId: string): Promise<Snapshot | null> {
  const { data, error } = await db.from("company_workspaces").select("data").eq("id", workspaceId).maybeSingle();
  if (error) throw error;
  return (data?.data as Snapshot | undefined) ?? null;
}

export async function pushWorkspace(db: SupabaseClient, workspaceId: string, snap: Snapshot) {
  const { error } = await db
    .from("company_workspaces")
    .update({ data: snap, updated_at: new Date().toISOString() })
    .eq("id", workspaceId);
  if (error) throw error;
}

/**
 * Runs once per account on first sign-in after company workspaces exist: brings in the old
 * one-row-per-user workspace (if there is one) as the first company, otherwise starts with an
 * empty "My company". After this, an account always has at least one company workspace.
 */
export async function ensureWorkspace(db: SupabaseClient, userId: string): Promise<CompanyWorkspace[]> {
  const existing = await listWorkspaces(db, userId);
  if (existing.length) return existing;
  const legacy = await pullLegacySnapshot(db, userId).catch(() => null);
  const created = await createWorkspace(db, userId, "My company", legacy ?? {});
  return [created];
}
