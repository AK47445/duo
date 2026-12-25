"use client";

import { withBase } from "@/lib/basePath";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Download, Upload } from "lucide-react";
import { allQuestions, type Answers } from "@/lib/assessment";
import { defaultProfile, type CompanyProfile, type NumericProfileKey } from "@/lib/financial";
import { ACTIVITY_KEY, REGISTER_KEY } from "@/lib/register";
import { ASSESSMENT_KEY, HISTORY_KEY, PROFILE_KEY, readJson } from "@/lib/storage";
import { useSavedData } from "@/lib/useSavedData";
import { useConsultant } from "@/components/consultant/ConsultantProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import Link from "next/link";
import { team } from "@/lib/team";
import ExampleCompanies, { examples } from "./ExampleCompanies";
import { loadWorkspaceFile } from "@/lib/workspaceFile";
import { startPitch } from "@/lib/salesDemo";

const numericFields: { key: NumericProfileKey; label: string; prefix?: string }[] = [
  { key: "annualRevenue", label: "Annual revenue", prefix: "$" },
  { key: "employees", label: "Employees" },
  { key: "sensitiveRecords", label: "Sensitive records held" },
];

const EXPORT_KEYS = [ASSESSMENT_KEY, HISTORY_KEY, PROFILE_KEY, REGISTER_KEY, ACTIVITY_KEY];

type DataRow = { key: string; label: string; detail: string; resetLabel: string; present: boolean };

function readDataRows(): DataRow[] {
  const answers = readJson<{ answers?: Answers }>(ASSESSMENT_KEY)?.answers ?? {};
  const answered = allQuestions.filter((q) => answers[q.id]).length;
  const history = readJson<unknown[]>(HISTORY_KEY) ?? [];
  const register = readJson<unknown[]>(REGISTER_KEY);
  const activity = readJson<unknown[]>(ACTIVITY_KEY);
  const profile = readJson<Partial<CompanyProfile>>(PROFILE_KEY);
  return [
    {
      key: ASSESSMENT_KEY,
      label: "Assessment answers",
      detail: answered ? `${answered} of ${allQuestions.length} answered` : "Not started, demo answers in use",
      resetLabel: "Clear",
      present: answered > 0,
    },
    {
      key: HISTORY_KEY,
      label: "Score history",
      detail: history.length ? `${history.length} ${history.length === 1 ? "point" : "points"}` : "Empty",
      resetLabel: "Clear",
      present: history.length > 0,
    },
    {
      key: REGISTER_KEY,
      label: "Risk register",
      detail: register ? `${register.length} risks` : "Sample risks",
      resetLabel: "Reset to sample",
      present: Boolean(register),
    },
    {
      key: ACTIVITY_KEY,
      label: "Activity log",
      detail: activity ? `${activity.length} entries` : "Sample activity",
      resetLabel: "Reset to sample",
      present: Boolean(activity),
    },
    {
      key: PROFILE_KEY,
      label: "Company profile",
      detail: profile ? profile.name || "Custom" : "Demo company",
      resetLabel: "Reset to demo",
      present: Boolean(profile),
    },
  ];
}

export default function SettingsPanel() {
  const { loaded, profile, setProfile } = useSavedData();
  const consultant = useConsultant();
  const auth = useAuth();
  const [draft, setDraft] = useState<CompanyProfile | null>(null);
  const [saved, setSaved] = useState(false);
  const [engine, setEngine] = useState<"claude" | "builtin" | "unknown" | null>(null);
  const [rows, setRows] = useState<DataRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refreshRows = useCallback(() => setRows(readDataRows()), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage once on mount
    refreshRows();
    fetch(withBase("/api/consultant"))
      .then((r) => r.json())
      .then((d: { mode?: string }) => setEngine(d.mode === "claude" ? "claude" : "builtin"))
      .catch(() => setEngine("unknown"));
  }, [refreshRows]);

  if (!loaded) return <div className="card h-[600px] animate-pulse" />;

  const form = draft ?? profile;
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(profile);

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const clean = { ...draft, name: draft.name.trim() || defaultProfile.name };
    setProfile(() => clean);
    setDraft(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    refreshRows();
  }

  function resetKey(row: DataRow) {
    if (!window.confirm(`${row.resetLabel}: ${row.label}? This can't be undone.`)) return;
    localStorage.removeItem(row.key);
    if (row.key === PROFILE_KEY) setProfile(() => defaultProfile);
    refreshRows();
    setNotice(`${row.label} reset.`);
  }

  function exportData() {
    const data: Record<string, unknown> = {};
    for (const k of EXPORT_KEYS) {
      const v = readJson(k);
      if (v !== null) data[k] = v;
    }
    const blob = new Blob(
      [JSON.stringify({ app: "breachmeter", exportedAt: new Date().toISOString(), data }, null, 2)],
      { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `breachmeter-data-${new Date().toLocaleDateString("en-CA")}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importData(file: File) {
    importText(await file.text(), file.name);
  }

  function importText(text: string, fileName: string) {
    const error = loadWorkspaceFile(text, fileName);
    if (error === "") return; // cancelled
    if (error) return setNotice(`Couldn't load it: ${error}.`);
    const isExample = examples.some((e) => e.file === fileName);
    // A full page load on purpose, so every page and provider re-reads the new data.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (isExample) window.location.href = withBase("/dashboard");
    else window.location.reload();
  }

  function deleteAll() {
    if (!window.confirm("Delete all Breachmeter data in this browser? Assessment, history, register, profile and chat. This can't be undone."))
      return;
    for (const k of EXPORT_KEYS) localStorage.removeItem(k);
    consultant.clear();
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      {notice && (
        <p className="flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-2.5 text-sm text-ink-2">
          {notice}
          <button onClick={() => setNotice(null)} className="text-xs text-faint hover:text-ink">
            Dismiss
          </button>
        </p>
      )}

      {/* Account */}
      <div id="account" className="scroll-mt-6">
        <Section title="Account" text="Sign in to keep your data in sync across browsers and computers.">
          {!auth.configured ? (
            <p className="text-sm text-muted">
              {process.env.NODE_ENV === "development" ? (
                <>
                  Logins aren&apos;t connected yet, so the app is in demo mode.{" "}
                  <Link href="/login" className="text-ink underline-offset-2 hover:underline">
                    See setup steps
                  </Link>
                </>
              ) : (
                "Accounts are coming soon. Until then, everything you enter is saved in this browser."
              )}
            </p>
          ) : !auth.user ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">Not signed in. Your data is saved in this browser only.</p>
              <Link href="/login" className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink-2">
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <dl className="divide-y divide-line border-y border-line text-sm">
                <Row label="Signed in as">
                  <span className="text-ink">{auth.user.email}</span>
                </Row>
                <Row label="Sync">
                  <span className="flex items-center gap-4">
                    <span className={auth.status === "error" ? "text-accent" : "text-muted"}>
                      {auth.status === "error"
                        ? `Failed: ${auth.error}`
                        : auth.status === "syncing"
                          ? "Syncing…"
                          : auth.lastSynced
                            ? `Saved at ${auth.lastSynced.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
                            : "Connecting…"}
                    </span>
                    <button onClick={auth.syncNow} className="text-sm text-ink underline-offset-2 hover:underline">
                      Sync now
                    </button>
                  </span>
                </Row>
              </dl>
              <button onClick={auth.signOut} className="mt-4 text-sm text-muted hover:text-ink">
                Sign out
              </button>
              <p className="mt-1 text-xs text-faint">
                Signing out removes your data from this browser. It stays in your account.
              </p>
            </>
          )}
        </Section>
      </div>

      {/* Companies */}
      {auth.user && (
        <Section title="Companies" text="Pick one from the sidebar to switch instantly. Rename, add or delete a company here.">
          <ul className="divide-y divide-line border-y border-line text-sm">
            {auth.workspaces.map((w) => {
              const active = w.id === auth.activeWorkspaceId;
              return (
                <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <button
                    onClick={() => !active && auth.switchWorkspace(w.id)}
                    className={`flex items-center gap-2 text-left ${active ? "font-medium text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden />}
                    {w.name}
                  </button>
                  <span className="flex items-center gap-4 text-xs">
                    <button
                      onClick={() => {
                        const name = window.prompt("Rename company", w.name);
                        if (name && name.trim()) auth.renameCompany(w.id, name);
                      }}
                      className="text-ink underline-offset-2 hover:underline"
                    >
                      Rename
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${w.name}"? This can't be undone.`)) auth.deleteCompany(w.id);
                      }}
                      disabled={auth.workspaces.length <= 1}
                      className="text-accent hover:underline disabled:cursor-default disabled:text-faint disabled:no-underline"
                    >
                      Delete
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
          <button
            onClick={() => {
              const name = window.prompt("New company name");
              if (name && name.trim()) auth.createCompany(name);
            }}
            className="mt-4 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink hover:border-ink"
          >
            Add company
          </button>
        </Section>
      )}

      {/* Company */}
      <Section title="Company" text="Used across the dashboard, the financial model, reports and the AI consultant.">
        <form onSubmit={saveProfile} className="space-y-4">
          <Field label="Company name">
            <input
              value={form.name}
              onChange={(e) => setDraft({ ...form, name: e.target.value })}
              maxLength={80}
              className="input"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            {numericFields.map((f) => (
              <Field key={f.key} label={f.label}>
                <div className="relative">
                  {f.prefix && <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-faint">{f.prefix}</span>}
                  <input
                    type="number"
                    min={0}
                    value={form[f.key]}
                    onChange={(e) => setDraft({ ...form, [f.key]: Math.max(0, Number(e.target.value) || 0) })}
                    className={`input tabular-nums ${f.prefix ? "pl-7" : ""}`}
                  />
                </div>
              </Field>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={!dirty}
              className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save changes
            </button>
            {dirty && (
              <button type="button" onClick={() => setDraft(null)} className="text-sm text-muted hover:text-ink">
                Cancel
              </button>
            )}
            {saved && (
              <span className="flex items-center gap-1 text-sm text-emerald-700">
                <Check className="h-4 w-4" /> Saved
              </span>
            )}
          </div>
        </form>
      </Section>

      {/* AI consultant */}
      <Section title="AI consultant" text="Answers questions about your risks using the data on this page.">
        <dl className="divide-y divide-line border-y border-line text-sm">
          <Row label="Engine">
            {engine === null ? (
              <span className="text-faint">Checking…</span>
            ) : engine === "claude" ? (
              <span className="flex items-center gap-2 text-ink">
                <span className="h-2 w-2 rounded-full bg-emerald-600" /> Claude (claude-opus-5-5)
              </span>
            ) : engine === "builtin" ? (
              <span className="flex items-center gap-2 text-ink">
                <span className="h-2 w-2 rounded-full bg-faint" /> Built-in answers (free, no API key)
              </span>
            ) : (
              <span className="text-accent">Couldn&apos;t reach the server</span>
            )}
          </Row>
          <Row label="Conversation">
            <span className="flex items-center gap-4">
              <span className="text-muted">
                {consultant.messages.length
                  ? `${consultant.messages.length} messages in this tab`
                  : "No messages yet"}
              </span>
              {consultant.messages.length > 0 && (
                <button onClick={consultant.clear} className="text-sm text-ink underline-offset-2 hover:underline">
                  Clear
                </button>
              )}
            </span>
          </Row>
        </dl>
        {engine === "builtin" && process.env.NODE_ENV === "development" && (
          <div className="mt-4 rounded-md bg-sunken px-4 py-3 text-[13px] leading-relaxed text-ink-2">
            To switch to Claude, add your key to <code className="font-mono text-xs">.env.local</code> in the project
            folder and restart the dev server:
            <pre className="mt-2 rounded bg-surface px-3 py-2 font-mono text-xs text-ink">ANTHROPIC_API_KEY=your-key-here</pre>
            <p className="mt-2 text-xs text-muted">The key stays on the server and is never sent to the browser.</p>
          </div>
        )}
      </Section>

      {/* Data */}
      <Section title="Your data" text={auth.user ? "Saved in this browser and synced to your account, so it follows you to other browsers." : "Stored in this browser only. Sign in to save it to your account."}>
        <dl className="divide-y divide-line border-y border-line text-sm">
          {rows.map((r) => (
            <Row key={r.key} label={r.label}>
              <span className="flex items-center gap-4">
                <span className="text-muted">{r.detail}</span>
                <button
                  onClick={() => resetKey(r)}
                  disabled={!r.present}
                  className="text-sm text-ink underline-offset-2 hover:underline disabled:cursor-default disabled:text-faint disabled:no-underline"
                >
                  {r.resetLabel}
                </button>
              </span>
            </Row>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={exportData}
            className="flex items-center gap-2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink hover:border-ink"
          >
            <Download className="h-4 w-4" /> Export as JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink hover:border-ink"
          >
            <Upload className="h-4 w-4" /> Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importData(f);
              e.target.value = "";
            }}
          />
          <span className="text-xs text-faint">Move your data to another browser or keep a backup.</span>
        </div>
      </Section>

      {/* Example companies */}
      <div id="examples" className="scroll-mt-6">
        <Section
          title="Example companies"
          text="Drag one onto the page, or click Load it, to see Breachmeter with a different business. Your own exported files can be dropped here too."
        >
          <ExampleCompanies onLoad={importText} />
          <p className="mt-3 text-xs text-faint">
            Loading replaces the data in this browser. Export first if you want to keep it.
          </p>
        </Section>
      </div>

      {/* Sales demo */}
      <Section
        title="Sales demo"
        text="A scripted walkthrough for pitching Breachmeter to a prospect: loads a sample company, then narrates a handful of stops across the dashboard, financial model, register, compliance and reports."
      >
        <button
          onClick={() => {
            if (window.confirm("Start the pitch demo? It replaces the data in this browser for the demo, then puts it back when you end it."))
              startPitch();
          }}
          className="rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink hover:border-ink"
        >
          Start pitch demo
        </button>
      </Section>

      {/* Danger zone */}
      <section className="rounded-lg border border-accent/30 bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="section-title">Delete all data</h2>
            <p className="mt-1 text-sm text-muted">
              Removes your assessment, history, register, profile and chat{auth.user ? ", here and in your account" : ""}. The app goes back to the demo company.
            </p>
          </div>
          <button
            onClick={deleteAll}
            className="rounded-md border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent hover:text-white"
          >
            Delete everything
          </button>
        </div>
      </section>

      <p className="pt-2 text-center text-xs text-faint">
        Breachmeter · built by{" "}
        {team.map((p, i) => (
          <span key={p.name}>
            {i > 0 && " and "}
            <a href={p.site} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink">
              {p.name}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="card grid gap-6 p-6 md:grid-cols-[220px_1fr]">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-2">{label}</span>
      {children}
    </label>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
      <dt className="text-ink">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
