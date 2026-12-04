import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  ClipboardCheck,
  DollarSign,
  FileText,
  LayoutDashboard,
  ListChecks,
  Settings,
} from "lucide-react";

export const metadata = { title: "How to use · Breachmeter" };

const pages = [
  {
    icon: LayoutDashboard,
    href: "/dashboard",
    name: "Overview",
    what: "The one-screen summary: security score, yearly exposure in dollars, the three fixes worth doing first, and every risk on a heatmap.",
    try: "Hover the trend line, then click a heatmap cell to see which risks are in it.",
  },
  {
    icon: ClipboardCheck,
    href: "/assessment",
    name: "Risk Assessment",
    what: "19 yes-or-no questions about your security controls, in five areas. Each answer is weighted by how critical the control is.",
    try: "Answer for your own company. Use Fill with demo answers to see how a half-finished program scores.",
  },
  {
    icon: DollarSign,
    href: "/financial",
    name: "Financial Exposure",
    what: "Turns the answers into expected yearly loss for each threat: the chance of an incident times what one would cost a business your size.",
    try: "Change revenue or headcount and watch the numbers scale. Tick fixes to see the return on each.",
  },
  {
    icon: ListChecks,
    href: "/register",
    name: "Risk Register",
    what: "Every known risk with an owner, likelihood, impact and status. Mitigated and accepted risks drop off the heatmap.",
    try: "Click Import assessment gaps to turn every missing control into a risk you can assign.",
  },
  {
    icon: BadgeCheck,
    href: "/compliance",
    name: "Compliance",
    what: "How far your answers get you toward NIST CSF 2.0, ISO 27001 and SOC 2. It's a readiness estimate, not an audit.",
    try: "Filter to Gaps and open one to see which control would close it.",
  },
  {
    icon: Bot,
    href: "/consultant",
    name: "AI Consultant",
    what: "Ask questions in plain English. Answers come from your own score, register and financial numbers. Also on every page from the round button.",
    try: "“What should we fix first?” or “Give me an executive summary.”",
  },
  {
    icon: FileText,
    href: "/reports",
    name: "Reports",
    what: "A board-ready report with the score, the dollars, the fix plan, the register and compliance. Choose the sections, then save it as a PDF.",
    try: "Untick sections your audience doesn't need before downloading.",
  },
  {
    icon: Settings,
    href: "/settings",
    name: "Settings",
    what: "Your company profile, example companies to try, and export, import or reset of everything saved.",
    try: "Drag an example company onto the page to see a dental group, a SaaS company or a credit union.",
  },
];

const faq = [
  {
    q: "Where is my data stored?",
    a: "In this browser only. Nothing you enter is sent to a server unless you ask the AI consultant a question. Use Export in Settings to keep a copy or move it to another computer.",
  },
  {
    q: "How is the security score worked out?",
    a: "Each control counts once, twice or three times depending on how critical it is. Yes earns full credit, Partially half, No or Not sure nothing. The score is the weighted share of credit, out of 100.",
  },
  {
    q: "Where do the dollar figures come from?",
    a: "For each threat, a yearly likelihood (higher when its controls are missing) times the cost of one incident for a business with your revenue, headcount and number of sensitive records. They're estimates to compare options, not a quote.",
  },
  {
    q: "Is the demo company real?",
    a: "No. Halcyon Freight Co. and the three example companies are made up. Nothing here is a real scan, audit or certification.",
  },
];

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 p-6 lg:p-8">
      <header>
        <h1 className="page-title">How to use Breachmeter</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
          Breachmeter shows a business where it&apos;s exposed to cyber attacks, what that could cost each year, and
          which fixes are worth the money. Everything starts with a demo company, so you can look around before
          answering anything.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard?tour=1"
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-ink/85"
          >
            Take the guided tour <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/assessment"
            className="rounded-lg border border-line-strong px-4 py-2.5 text-sm font-medium text-ink hover:border-ink"
          >
            Start the assessment
          </Link>
          <Link
            href="/settings#examples"
            className="rounded-lg border border-line-strong px-4 py-2.5 text-sm font-medium text-ink hover:border-ink"
          >
            Try an example company
          </Link>
        </div>
      </header>

      <section>
        <h2 className="section-title">In three steps</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            ["Answer the assessment", "About ten minutes. Not sure is a fine answer: it counts as missing until you check."],
            ["Read the overview", "Your score, the dollars at risk and the three fixes with the best return."],
            ["Share the report", "Save the board report as a PDF, or export your data to pick up later."],
          ].map(([t, d], n) => (
            <li key={t} className="card p-5">
              <span className="font-display text-sm font-bold text-accent">Step {n + 1}</span>
              <p className="mt-2 font-medium text-ink">{t}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="section-title">Each page</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {pages.map((p) => (
            <Link key={p.href} href={p.href} className="card group block p-5 transition-colors hover:border-line-strong">
              <div className="flex items-center gap-2.5">
                <p.icon className="h-4.5 w-4.5 text-ink" strokeWidth={1.75} />
                <h3 className="font-medium text-ink">{p.name}</h3>
                <ArrowRight className="ml-auto h-4 w-4 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{p.what}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                <span className="font-medium text-ink">Try:</span> {p.try}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">Good to know</h2>
        <dl className="mt-4 divide-y divide-line rounded-lg border border-line bg-surface">
          {faq.map((f) => (
            <div key={f.q} className="p-5">
              <dt className="font-medium text-ink">{f.q}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-ink-2">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
