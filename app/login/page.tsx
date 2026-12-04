import Link from "next/link";
import { ShieldHalf } from "lucide-react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Sign in · RiskLens AI" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-paper font-body text-ink lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <ShieldHalf className="h-5 w-5" /> RiskLens AI
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <LoginForm />
        </div>
        <p className="text-xs text-faint">
          Prefer to look around first?{" "}
          <Link href="/dashboard" className="text-muted underline-offset-2 hover:text-ink hover:underline">
            Open the demo without an account
          </Link>
        </p>
      </div>

      <aside className="relative hidden overflow-hidden border-l border-line bg-ink text-paper lg:flex lg:flex-col lg:justify-end lg:p-14">
        <div className="login-grid absolute inset-0 opacity-[0.08]" />
        <div className="absolute top-14 right-14 left-14 space-y-3">
          {[
            ["Ransomware", 92],
            ["Phishing", 78],
            ["Cloud misconfig", 64],
          ].map(([name, v], i) => (
            <div
              key={name}
              className="animate-rise rounded-lg border border-paper/10 bg-paper/[0.04] px-4 py-3"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="flex justify-between text-xs text-paper/70">
                <span>{name}</span>
                <span className="tabular-nums">{v}</span>
              </div>
              <div className="mt-2 h-1 rounded-full bg-paper/10">
                <div
                  className="animate-grow h-1 origin-left rounded-full bg-accent"
                  style={{ width: `${v}%`, animationDelay: `${300 + i * 120}ms` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="relative font-display text-4xl leading-[1.05] font-bold tracking-[-0.03em]">
          Your risk picture,
          <br />
          saved to your account.
        </p>
        <p className="relative mt-4 max-w-sm text-paper/60">
          Sign in to keep your assessment, risk register and company profile in sync across browsers.
        </p>
      </aside>
    </div>
  );
}
