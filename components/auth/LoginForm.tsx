"use client";

import { withBase } from "@/lib/basePath";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2, MailCheck } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

type Mode = "signin" | "signup" | "reset";

const titles: Record<Mode, [string, string]> = {
  signin: ["Welcome back", "Sign in to sync your Breachmeter data."],
  signup: ["Create an account", "Free. Your demo data comes with you."],
  reset: ["Reset your password", "We'll email you a link to choose a new one."],
};

export default function LoginForm() {
  const { configured, user, signOut } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  if (!configured) return <SetupSteps />;

  if (user) {
    return (
      <div>
        <h1 className="page-title">You&apos;re signed in</h1>
        <p className="mt-3 text-muted">
          Signed in as <span className="text-ink">{user.email}</span>.
        </p>
        <div className="mt-8 flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-ink-2"
          >
            Go to dashboard <ArrowRight className="h-4 w-4" />
          </Link>
          <button onClick={signOut} className="text-sm text-muted hover:text-ink">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const db = getSupabase();
    if (!db) return;
    setBusy(true);
    setError(null);
    try {
      const redirect = `${window.location.origin}${withBase("/dashboard")}`;
      if (mode === "signin") {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
      } else if (mode === "signup") {
        const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
        if (error) throw error;
        if (data.session) router.push("/dashboard");
        else setSent(`We sent a confirmation link to ${email}. Open it to finish creating your account.`);
      } else {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${withBase("/settings")}` });
        if (error) throw error;
        setSent(`If an account exists for ${email}, a reset link is on its way.`);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const switchTo = (m: Mode) => {
    setMode(m);
    setError(null);
    setSent(null);
  };

  if (sent) {
    return (
      <div>
        <MailCheck className="h-8 w-8 text-ink" strokeWidth={1.5} />
        <h1 className="page-title mt-5">Check your email</h1>
        <p className="mt-3 leading-relaxed text-muted">{sent}</p>
        <button onClick={() => switchTo("signin")} className="mt-8 text-sm text-ink underline-offset-2 hover:underline">
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">{titles[mode][0]}</h1>
      <p className="mt-3 text-muted">{titles[mode][1]}</p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-2">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input py-2.5"
          />
        </label>
        {mode !== "reset" && (
          <label className="block">
            <span className="mb-1.5 flex justify-between text-xs font-medium text-ink-2">
              Password
              {mode === "signin" && (
                <button type="button" onClick={() => switchTo("reset")} className="font-normal text-muted hover:text-ink">
                  Forgot?
                </button>
              )}
            </span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input py-2.5"
            />
            {mode === "signup" && <span className="mt-1 block text-xs text-faint">At least 8 characters.</span>}
          </label>
        )}

        {error && <p className="rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-sm text-accent">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-ink-2 disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {mode === "signin" ? (
          <>
            New to Breachmeter?{" "}
            <button onClick={() => switchTo("signup")} className="text-ink underline-offset-2 hover:underline">
              Create an account
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button onClick={() => switchTo("signin")} className="text-ink underline-offset-2 hover:underline">
              Sign in
            </button>
          </>
        )}
      </p>
    </div>
  );
}

/** Shown until the Supabase keys are added, so the page explains itself instead of failing. */
/** What a visitor sees on the live site while accounts are switched off. */
function AccountsComingSoon() {
  return (
    <div>
      <h1 className="page-title">Accounts are coming soon</h1>
      <p className="mt-3 leading-relaxed text-muted">
        Sign-in isn&apos;t open yet. Everything works without an account: your assessment, risk register and
        company profile are saved in this browser.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-ink-2"
      >
        Open the demo <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

/** Developer setup steps, shown only when running locally with `npm run dev`. */
function SetupSteps() {
  if (process.env.NODE_ENV !== "development") return <AccountsComingSoon />;
  return (
    <div>
      <p className="eyebrow">Setup needed</p>
      <h1 className="page-title mt-2">Logins aren&apos;t connected yet</h1>
      <p className="mt-3 leading-relaxed text-muted">
        The app works in demo mode without an account. To turn on sign-in, connect a free Supabase project:
      </p>
      <ol className="mt-6 space-y-3 text-sm leading-relaxed text-ink-2">
        {[
          <>Create a project at supabase.com.</>,
          <>
            In its SQL Editor, run <code className="font-mono text-xs">supabase/schema.sql</code> from this repo.
          </>,
          <>
            From Project Settings → API, copy the project URL and the publishable (anon) key into{" "}
            <code className="font-mono text-xs">.env.local</code>.
          </>,
          <>Restart the dev server.</>,
        ].map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="font-display font-bold text-faint">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <pre className="mt-6 overflow-x-auto rounded-md border border-line bg-surface px-4 py-3 font-mono text-xs leading-relaxed text-ink">
        {`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key`}
      </pre>
    </div>
  );
}
