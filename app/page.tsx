import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bot, Check, DollarSign, Gauge, Grid3x3, ShieldHalf } from "lucide-react";
import { team } from "@/lib/team";
import { company } from "@/lib/demo-data";
import { demoAnswers, scoreAssessment } from "@/lib/assessment";
import { defaultProfile, expectedLosses } from "@/lib/financial";
import ThemeToggle from "@/components/theme/ThemeToggle";

// The preview card shows the same numbers as the live demo dashboard, worked out by the same engine.
const demoResult = scoreAssessment(demoAnswers);
const kpis = {
  securityScore: demoResult.score,
  annualExposure: expectedLosses(demoAnswers, defaultProfile).total,
};
const riskCategories = [...demoResult.threatExposure]
  .sort((a, b) => b.exposure - a.exposure)
  .map((t) => ({ name: t.threat, score: t.exposure }));
// Sign-in only appears once Supabase is connected (see README).
const accountsOn = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
);
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
import Reveal from "@/components/landing/Reveal";
import ProductTour from "@/components/landing/ProductTour";
import LandingExamples from "@/components/landing/LandingExamples";
import { ChatVisual, HeatmapVisual, LossVisual, ScoreVisual } from "@/components/landing/FeatureVisuals";

const features = [
  {
    icon: Gauge,
    title: "One security score",
    text: "Turns a pile of controls and findings into a single number leadership can track month to month.",
    points: ["Weighted by how critical each control is", "Scores for each area, not just the total", "A trend line every time you retake it"],
    Visual: ScoreVisual,
  },
  {
    icon: Grid3x3,
    title: "Risk heatmap",
    text: "Every risk plotted by likelihood and impact, so the scary ones are obvious at a glance.",
    points: ["Owners and statuses for every risk", "Import gaps straight from the assessment", "Mitigated risks drop off automatically"],
    Visual: HeatmapVisual,
  },
  {
    icon: DollarSign,
    title: "Dollars, not jargon",
    text: "Estimates annual financial exposure so a security fix can be weighed like any other investment.",
    points: ["Expected loss for each threat", "Cost and return for every fix", "Tuned to your revenue, headcount and data"],
    Visual: LossVisual,
  },
  {
    icon: Bot,
    title: "AI consultant",
    text: "Plain-English explanations and remediation steps for each risk, available on every screen.",
    points: ["Answers from your own numbers", "Knows your register and compliance gaps", "Works free, or with Claude for deeper answers"],
    Visual: ChatVisual,
  },
];

const steps = [
  { title: "Answer 19 questions", text: "Plain-English questions about your controls. No scanners, no agents to install." },
  { title: "See your risk in dollars", text: "A score, a heatmap and the expected yearly cost of each threat." },
  { title: "Fix what pays off", text: "A ranked plan, a compliance read-out and a report for the board." },
];

const marquee = [
  "NIST CSF 2.0",
  "ISO/IEC 27001",
  "SOC 2",
  "Ransomware",
  "Phishing",
  "Cloud misconfiguration",
  "Insider threats",
  "Data leakage",
  "Risk register",
  "Board-ready PDF reports",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      {/* Top nav */}
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/85 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold whitespace-nowrap">
            <ShieldHalf className="h-5 w-5" />
            Breachmeter
          </Link>
          <div className="flex items-center gap-1 text-[15px] sm:gap-2">
            <a href="#product" className="hidden px-3 py-1.5 text-ink/60 hover:text-ink md:block">
              Product
            </a>
            <a href="#founders" className="hidden px-3 py-1.5 text-ink/60 hover:text-ink md:block">
              Founders
            </a>
            {team.map((p) => (
              <a
                key={p.name}
                href={p.site}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-0.5 px-2 py-1.5 text-ink/60 hover:text-ink sm:inline-flex sm:px-3"
              >
                {p.name.split(" ")[0]}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
            {accountsOn && (
              <Link href="/login" className="hidden px-3 py-1.5 text-ink/60 hover:text-ink sm:block">
                Sign in
              </Link>
            )}
            <ThemeToggle className="p-2" />
            <Link
              href="/dashboard"
              className="ml-1 rounded-full bg-ink px-4 py-1.5 font-medium whitespace-nowrap text-paper hover:bg-ink/85"
            >
              Live demo
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-20 pb-24 lg:grid-cols-[1.2fr_1fr] lg:pt-28">
        <div>
          <p className="animate-rise flex items-center gap-2 text-ink/60">
            <span className="animate-ping-soft h-2 w-2 rounded-full bg-accent" />
            Cyber risk, made clear
          </p>
          <h1 className="animate-rise mt-5 font-display [animation-delay:100ms] text-7xl leading-[0.9] font-extrabold tracking-[-0.04em] sm:text-8xl lg:text-[8.5rem]">
            Breach
            <br />
            meter
          </h1>
          <p className="animate-rise mt-8 max-w-xl text-lg [animation-delay:200ms] leading-relaxed text-ink/65">
            A cybersecurity risk platform that shows a business where it&apos;s exposed, what that exposure could
            cost, and which fixes matter most. Built by two Penn State cybersecurity students who like the moment a
            security finding turns into a decision.
          </p>
          <div className="animate-rise mt-9 flex flex-wrap gap-3 [animation-delay:300ms]">
            <Link
              href="/dashboard"
              className="rounded-xl bg-ink px-6 py-3.5 font-medium text-paper hover:bg-ink/85"
            >
              Open the live demo
            </Link>
            <a
              href="#founders"
              className="rounded-xl border border-ink/10 bg-surface px-6 py-3.5 font-medium hover:border-ink/25"
            >
              Meet the founders
            </a>
          </div>
          <p className="animate-rise mt-6 inline-flex items-center gap-2 rounded-full border [animation-delay:400ms] border-ink/10 bg-surface px-3.5 py-1.5 text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live: assessment, financials, register, compliance &amp; reports
          </p>
        </div>

        {/* Preview card */}
        <Link href="/dashboard" className="animate-rise group relative block [animation-delay:250ms]">
          {/* Second sheet behind, like a report on a desk */}
          <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-xl border border-ink/10 bg-sunken" />
          <div className="relative rounded-xl border border-ink/10 bg-surface shadow-[0_24px_48px_-24px_rgb(0_0_0/0.25)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-[0.5deg]">
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-3.5 text-xs">
              <span className="font-medium text-ink/50">{company.name}</span>
              <span className="rounded-full border border-ink/10 px-2 py-0.5 text-ink/50">Demo</span>
            </div>

            <div className="grid grid-cols-2 border-b border-ink/10">
              <div className="px-6 py-5">
                <p className="text-[12.5px] font-medium text-ink/50">Security score</p>
                <p className="mt-2 font-display text-6xl leading-none font-bold tracking-[-0.04em] tabular-nums">
                  {kpis.securityScore}
                  <span className="ml-1 text-xl font-semibold tracking-normal text-ink/35">/100</span>
                </p>
              </div>
              <div className="border-l border-ink/10 px-6 py-5">
                <p className="text-[12.5px] font-medium text-ink/50">Annual exposure</p>
                <p className="mt-2 font-display text-[2.6rem] leading-none font-bold tracking-[-0.04em] text-accent tabular-nums">
                  {money.format(kpis.annualExposure)}
                </p>
                <p className="mt-2 text-xs text-ink/45">expected loss per year</p>
              </div>
            </div>

            <div className="px-6 py-5">
              <p className="mb-3 text-[12.5px] font-medium text-ink/50">Most exposed to</p>
              <ul className="space-y-3">
                {riskCategories.slice(0, 4).map((c, i) => (
                  <li key={c.name} className="grid grid-cols-[1.25rem_7.5rem_1fr_2rem] items-center gap-3 text-sm">
                    <span className="font-display text-xs font-bold text-ink/30">{i + 1}</span>
                    <span>{c.name}</span>
                    <span className="h-1 rounded-full bg-sunken">
                      <span
                        className="animate-grow block h-1 origin-left rounded-full"
                        style={{
                          width: `${c.score}%`,
                          background: c.score >= 80 ? "var(--color-accent)" : c.score >= 60 ? "var(--color-high)" : "var(--color-ink)",
                          animationDelay: `${600 + i * 140}ms`,
                        }}
                      />
                    </span>
                    <span className="text-right text-xs text-ink/45 tabular-nums">{c.score}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between border-t border-ink/10 px-6 py-3.5 text-sm">
              <span className="text-ink/45">Live demo dashboard</span>
              <span className="inline-flex items-center gap-1 font-medium">
                Open
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </Link>
      </section>

      {/* Coverage marquee */}
      <div className="overflow-hidden border-y border-ink/10 bg-surface py-4" aria-label="What Breachmeter covers">
        <div className="animate-marquee flex w-max gap-10 pr-10 hover:[animation-play-state:paused]">
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-10 text-[15px] whitespace-nowrap text-ink/55" aria-hidden={i >= marquee.length}>
              {m}
              <span className="h-1 w-1 rounded-full bg-accent" />
            </span>
          ))}
        </div>
      </div>

      {/* Product */}
      <section id="product" className="scroll-mt-16 border-t border-ink/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">What it does</h2>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/75">
            Most small and mid-size companies know they have security gaps. Few can say which ones matter or what
            they&apos;d cost. Breachmeter answers both.
          </p>
          <Reveal className="mt-14">
            <ProductTour />
          </Reveal>
        </div>
      </section>

      {/* Feature rows with animated visuals */}
      <section className="border-t border-ink/10 bg-paper/50">
        <div className="mx-auto max-w-6xl space-y-24 px-6 py-24">
          {features.map(({ icon: Icon, title, text, points, Visual }, i) => (
            <div key={title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <Reveal className={i % 2 ? "lg:order-2" : ""}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-surface">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em]">{title}</h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/65">{text}</p>
                <ul className="mt-6 space-y-2">
                  {points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[15px] text-ink/70">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-accent" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={150} className={i % 2 ? "lg:order-1" : ""}>
                <Visual />
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-ink/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <Reveal>
            <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Ten minutes to a clear picture</h2>
          </Reveal>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-3">
            <span className="absolute top-5 right-[16%] left-[16%] hidden h-px bg-ink/10 md:block" aria-hidden />
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 150}>
                <li className="relative text-center">
                  <span className="relative mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-paper">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-ink/60">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Example companies */}
      <section id="examples" className="scroll-mt-16 border-t border-ink/10 bg-surface/50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <Reveal>
            <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Try it on a different business</h2>
            <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/70">
              Three made-up companies at very different stages. Drag one anywhere on this page, or click Load it, and
              the dashboard opens with their numbers.
            </p>
          </Reveal>
          <div className="mt-10">
            <LandingExamples />
          </div>
        </div>
      </section>

      {/* Founders */}
      <section id="founders" className="scroll-mt-16 border-t border-ink/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Founders</h2>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/75">
            Two cybersecurity students at Penn State: one who breaks into companies through their people, one who
            makes their data make sense.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {team.map((p, i) => (
              <Reveal key={p.name} delay={i * 150}>
              <article className="flex h-full flex-col rounded-2xl border border-ink/10 bg-surface p-8 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-5">
                  {p.photo ? (
                    <Image
                      src={p.photo}
                      alt={`Headshot of ${p.name}`}
                      placeholder="blur"
                      sizes="80px"
                      className="h-20 w-20 shrink-0 rounded-full object-cover object-[center_25%] ring-1 ring-ink/10"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-ink font-display text-2xl font-bold tracking-[-0.02em] text-paper"
                    >
                      {p.initials}
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-4xl leading-none font-extrabold tracking-[-0.03em]">{p.name}</h3>
                    <p className="mt-3 text-ink/55">{p.role}</p>
                  </div>
                </div>
                <p className="mt-6 leading-relaxed text-ink/75">{p.bio}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.focus.map((f) => (
                    <li key={f} className="rounded-full bg-paper px-3 py-1 text-sm text-ink/70">
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href={p.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-1 self-start border-b border-ink/30 pb-0.5 font-medium hover:border-ink"
                >
                  {p.siteLabel} <ArrowUpRight className="h-4 w-4" />
                </a>
              </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="px-6 pb-24">
        <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-ink px-8 py-16 text-paper sm:px-16">
          <div className="login-grid absolute inset-0 opacity-[0.06]" aria-hidden />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-4xl leading-[1.02] font-bold tracking-[-0.03em] sm:text-5xl">
                Know your number before an attacker does.
              </h2>
              <p className="mt-4 max-w-lg text-lg text-paper/60">
                Try it on the demo company, then take the assessment for your own.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href="/dashboard" className="rounded-xl bg-paper px-6 py-3.5 font-medium text-ink hover:bg-surface">
                Open the live demo
              </Link>
              {accountsOn ? (
                <Link href="/login" className="rounded-xl border border-paper/20 px-6 py-3.5 font-medium hover:border-paper/50">
                  Create an account
                </Link>
              ) : (
                <Link href="/guide" className="rounded-xl border border-paper/20 px-6 py-3.5 font-medium hover:border-paper/50">
                  How it works
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-ink/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-sm text-ink/50">
          <p>© 2026 Manvir Saini &amp; Ayan Khan</p>
          <p>All dashboard data is simulated for a fictional company.</p>
        </div>
      </footer>
    </div>
  );
}
