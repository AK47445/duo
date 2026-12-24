// Weekly email when a company's security score has dropped since the last check.
//
// Deploy: `supabase functions deploy weekly-score-alert`. Set these function secrets first
// (Supabase dashboard -> Edge Functions -> weekly-score-alert -> Secrets, or `supabase secrets set`):
//   RESEND_API_KEY    — from https://resend.com
//   ALERT_FROM_EMAIL  — a sender address verified with Resend, e.g. "Breachmeter <alerts@yourdomain.com>"
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set automatically by Supabase.
// Then schedule a weekly call — see the pg_cron snippet at the bottom of supabase/schema.sql.
//
// Reads only `company_workspaces` (the multi-company table added for pitch/consultant use), so
// an account that hasn't signed in since that table was added needs one more sign-in first —
// the app copies its old single row in automatically (lib/companyWorkspaces.ts).
//
// This file runs on Deno, not Node: it's outside the Next.js app's tsconfig/eslint on purpose.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const HISTORY_KEY = "risklens.history.v1";
const DROP_THRESHOLD = 5; // points; smaller week-to-week dips are noise, not worth an email

type ScorePoint = { date: string; score: number };

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("ALERT_FROM_EMAIL");
  if (!url || !serviceKey) return Response.json({ error: "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing" }, { status: 500 });

  const db = createClient(url, serviceKey);
  const { data: workspaces, error } = await db.from("company_workspaces").select("id, owner_id, name, data");
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let checked = 0;
  let alerted = 0;
  const errors: string[] = [];

  for (const w of workspaces ?? []) {
    checked++;
    try {
      const history = (w.data as Record<string, unknown> | null)?.[HISTORY_KEY] as ScorePoint[] | undefined;
      if (!Array.isArray(history) || history.length < 2) continue;
      const [prev, latest] = history.slice(-2);
      const drop = prev.score - latest.score;
      if (drop < DROP_THRESHOLD) continue;

      if (!resendKey || !from) {
        errors.push(`${w.name}: score dropped ${drop} points but RESEND_API_KEY / ALERT_FROM_EMAIL aren't set`);
        continue;
      }
      const { data: owner } = await db.auth.admin.getUserById(w.owner_id);
      const email = owner?.user?.email;
      if (!email) continue;

      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: email,
          subject: `${w.name}: security score dropped ${drop} points`,
          text: `${w.name}'s Breachmeter score fell from ${prev.score} to ${latest.score} (as of ${latest.date}). Sign in to see what changed.`,
        }),
      });
      if (!sent.ok) errors.push(`${w.name}: Resend ${sent.status} ${await sent.text()}`);
      else alerted++;
    } catch (e) {
      errors.push(`${w.name}: ${(e as Error).message}`);
    }
  }

  return Response.json({ checked, alerted, errors });
});
