import Link from "next/link";
import { ArrowUpRight, ShieldHalf, Gauge, Grid3x3, DollarSign, Bot } from "lucide-react";
import { team } from "@/lib/team";
import { company, kpis, riskCategories } from "@/lib/demo-data";

const features = [
  {
    icon: Gauge,
    title: "One security score",
    text: "Turns a pile of controls and findings into a single number leadership can track month to month.",
  },
  {
    icon: Grid3x3,
    title: "Risk heatmap",
    text: "Every risk plotted by likelihood and impact, so the scary ones are obvious at a glance.",
  },
  {
    icon: DollarSign,
    title: "Dollars, not jargon",
    text: "Estimates annual financial exposure so a security fix can be weighed like any other investment.",
  },
  {
    icon: Bot,
    title: "AI consultant",
    text: "Plain-English explanations and remediation steps for each risk, available on every screen.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f3f2ee] font-body text-[#161615]">
      {/* Top nav */}
      <header className="sticky top-0 z-20 border-b border-black/10 bg-[#f3f2ee]/85 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <ShieldHalf className="h-5 w-5" />
            RiskLens AI
          </Link>
          <div className="flex items-center gap-1 text-[15px] sm:gap-2">
            <a href="#product" className="hidden px-3 py-1.5 text-black/60 hover:text-black md:block">
              Product
            </a>
            <a href="#founders" className="hidden px-3 py-1.5 text-black/60 hover:text-black md:block">
              Founders
            </a>
            {team.map((p) => (
              <a
                key={p.name}
                href={p.site}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 px-2 py-1.5 text-black/60 hover:text-black sm:px-3"
              >
                {p.name.split(" ")[0]}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
            <Link
              href="/dashboard"
              className="ml-1 rounded-full bg-[#161615] px-4 py-1.5 font-medium text-[#f3f2ee] hover:bg-black"
            >
              Live demo
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-20 pb-24 lg:grid-cols-[1.2fr_1fr] lg:pt-28">
        <div>
          <p className="flex items-center gap-2 text-black/60">
            <span className="h-2 w-2 rounded-full bg-[#d4472b]" />
            Cyber risk, made clear
          </p>
          <h1 className="mt-5 font-display text-7xl leading-[0.9] font-extrabold tracking-[-0.04em] sm:text-8xl lg:text-[8.5rem]">
            RiskLens
            <br />
            AI
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-black/65">
            A cybersecurity risk platform that shows a business where it&apos;s exposed, what that exposure could
            cost, and which fixes matter most. Built by two Penn State cybersecurity students who like the moment a
            security finding turns into a decision.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#161615] px-6 py-3.5 font-medium text-[#f3f2ee] hover:bg-black"
            >
              Open the live demo
            </Link>
            <a
              href="#founders"
              className="rounded-xl border border-black/10 bg-white px-6 py-3.5 font-medium hover:border-black/25"
            >
              Meet the founders
            </a>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live: assessment, financials, register, compliance &amp; reports
          </p>
        </div>

        {/* Preview card */}
        <Link href="/dashboard" className="group relative block">
          {/* Second sheet behind, like a report on a desk */}
          <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-xl border border-black/10 bg-[#ebeae5]" />
          <div className="relative rounded-xl border border-black/10 bg-white shadow-[0_24px_48px_-24px_rgba(22,22,21,0.25)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-[0.5deg]">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-3.5 text-xs">
              <span className="font-medium tracking-[0.08em] text-black/45 uppercase">{company.name}</span>
              <span className="rounded-full border border-black/10 px-2 py-0.5 text-black/50">Demo</span>
            </div>

            <div className="grid grid-cols-2 border-b border-black/10">
              <div className="px-6 py-5">
                <p className="text-[11px] font-medium tracking-[0.08em] text-black/45 uppercase">Security score</p>
                <p className="mt-2 font-display text-6xl leading-none font-bold tracking-[-0.04em] tabular-nums">
                  {kpis.securityScore}
                  <span className="ml-1 text-xl font-semibold tracking-normal text-black/35">/100</span>
                </p>
              </div>
              <div className="border-l border-black/10 px-6 py-5">
                <p className="text-[11px] font-medium tracking-[0.08em] text-black/45 uppercase">Annual exposure</p>
                <p className="mt-2 font-display text-[2.6rem] leading-none font-bold tracking-[-0.04em] text-[#d4472b] tabular-nums">
                  ${Math.round(kpis.annualExposure / 1000)}K
                </p>
                <p className="mt-2 text-xs text-black/45">expected loss per year</p>
              </div>
            </div>

            <div className="px-6 py-5">
              <p className="mb-3 text-[11px] font-medium tracking-[0.08em] text-black/45 uppercase">Most exposed to</p>
              <ul className="space-y-3">
                {riskCategories.slice(0, 4).map((c, i) => (
                  <li key={c.name} className="grid grid-cols-[1.25rem_7.5rem_1fr_2rem] items-center gap-3 text-sm">
                    <span className="font-display text-xs font-bold text-black/30">{i + 1}</span>
                    <span>{c.name}</span>
                    <span className="h-1 rounded-full bg-[#ebeae5]">
                      <span
                        className="block h-1 rounded-full"
                        style={{
                          width: `${c.score}%`,
                          background: c.score >= 80 ? "#d4472b" : c.score >= 60 ? "#d9733f" : "#161615",
                        }}
                      />
                    </span>
                    <span className="text-right text-xs text-black/45 tabular-nums">{c.score}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between border-t border-black/10 px-6 py-3.5 text-sm">
              <span className="text-black/45">Live demo dashboard</span>
              <span className="inline-flex items-center gap-1 font-medium">
                Open
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </Link>
      </section>

      {/* Product */}
      <section id="product" className="scroll-mt-16 border-t border-black/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">What it does</h2>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-black/75">
            Most small and mid-size companies know they have security gaps. Few can say which ones matter or what
            they&apos;d cost. RiskLens answers both.
          </p>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-black/10 bg-white p-6">
                <Icon className="h-6 w-6" />
                <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-black/60">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founders */}
      <section id="founders" className="scroll-mt-16 border-t border-black/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Founders</h2>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-black/75">
            Two cybersecurity students at Penn State: one who breaks into companies through their people, one who
            makes their data make sense.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {team.map((p) => (
              <article key={p.name} className="flex flex-col rounded-2xl border border-black/10 bg-white p-8">
                <h3 className="font-display text-4xl leading-none font-extrabold tracking-[-0.03em]">{p.name}</h3>
                <p className="mt-3 text-black/55">{p.role}</p>
                <p className="mt-6 leading-relaxed text-black/75">{p.bio}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.focus.map((f) => (
                    <li key={f} className="rounded-full bg-[#f3f2ee] px-3 py-1 text-sm text-black/70">
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href={p.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-1 self-start border-b border-black/30 pb-0.5 font-medium hover:border-black"
                >
                  {p.siteLabel} <ArrowUpRight className="h-4 w-4" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-black/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-sm text-black/50">
          <p>© 2026 Manvir Saini &amp; Ayan Khan</p>
          <p>All dashboard data is simulated for a fictional company.</p>
        </div>
      </footer>
    </div>
  );
}
