# RiskLens AI

A cybersecurity risk management dashboard: security score, financial exposure, a 5×5 risk heatmap, and risk tracking for a business.

> All data is simulated for a fictional company (Halcyon Freight Co.). Nothing here is a real scan, audit, or certification.
> "RiskLens AI" is a working name and will be replaced with an original brand before public marketing.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · Recharts · Lucide icons

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Try it with example companies

Settings → **Example companies** has three ready-made businesses (a dental group, a SaaS company and a credit union). Drag one onto the page or click **Load it**, and the dashboard switches to that company. The files live in [`public/examples/`](public/examples) and use the same format as **Export as JSON**, so you can also drop your own export anywhere on the Settings page.

## Light and dark theme

The moon/sun button (sidebar on desktop, top bar on phones, nav on the landing page) switches themes. The choice is saved in the browser. Colors come from the tokens in `app/globals.css`, so use `bg-surface`, `text-ink`, `border-line` and friends instead of hard-coded hex values and both themes stay correct. Printed reports always use the light colors.

## AI consultant (optional Claude API key)

The AI consultant (chat button on every page) works without any setup in **built-in mode**, answering common questions from your own data.

For open-ended answers powered by Claude, create a file named `.env.local` in the project folder:

```
ANTHROPIC_API_KEY=your-key-here
```

Get a key at https://console.anthropic.com, then restart `npm run dev`. `.env.local` is git-ignored, so the key is never committed. Each question costs a few cents.

## Accounts and sync (optional Supabase)

Without setup the app runs in demo mode and saves data in the browser. To turn on sign-in and sync:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project's SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql). It creates one `workspaces` row per user, locked down with row-level security so users can only read their own.
3. From Project Settings → API, add these to `.env.local` and restart the dev server:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Both values are meant to be public. Never put the `service_role` / secret key in a `NEXT_PUBLIC_` variable.

On first sign-in, a new account takes the browser's current data; an existing account's data replaces the browser's. Signing out removes the data from that browser.

## Roadmap

- [x] **Phase 1 — Foundation:** dashboard, navigation, branding, reusable components
- [x] **Risk assessment engine:** questionnaire, weighted scoring, control mapping
- [x] **Financial risk analysis:** expected annual loss, mitigation cost, security ROI
- [x] **Risk register:** add, edit and track risks; import assessment gaps
- [x] **AI consultant:** risk explanations, remediation advice, executive summaries
- [x] **Compliance readiness:** NIST CSF 2.0, ISO 27001:2022 and SOC 2 mapped from the assessment (estimate, not an audit)
- [x] **PDF reports:** printable board report (score, exposure, fixes, register, compliance) saved via the browser's Save as PDF
- [x] **Backend:** email sign-in and cloud sync of saved data (Supabase), with demo mode when not configured
- [ ] **Deploy:** Vercel, documentation, public demo
- [ ] **Sales demo:** guided walkthrough for a customer pitch
