# Breachmeter

A cybersecurity risk management dashboard: security score, financial exposure, a 5×5 risk heatmap, and risk tracking for a business.

> All data is simulated for a fictional company (Halcyon Freight Co.). Nothing here is a real scan, audit, or certification.
> Breachmeter was called RiskLens AI while it was being built. It was renamed because RiskLens is already a cyber risk quantification company (now part of SAFE). Saved browser data still uses the old `risklens.` storage keys so nothing is lost.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · Recharts · Lucide icons

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where it lives

The app is served at **https://ayank.org/breachmeter**. `next.config.ts` sets `basePath: "/breachmeter"` and ayank.org's `vercel.json` forwards that path to this Vercel project. The bare Vercel address redirects there too.

`next/link`, `router.push`, `next/image` and metadata add the base path on their own. A plain `fetch()`, `<a href>` or `window.location` does not, so wrap those paths in `withBase()` from `lib/basePath.ts`. Run it locally at http://localhost:3000/breachmeter.

## How to use page and guided tour

**How to use** in the sidebar explains every page in plain English. The dashboard offers first-time visitors a one-minute spotlight tour (also from **Take the tour**, or `/dashboard?tour=1`). Tour stops are elements with a `data-tour` attribute; the steps live in `components/tour/GuidedTour.tsx`.

## Try it with example companies

The landing page and Settings → **Example companies** have three ready-made businesses (a dental group, a SaaS company and a credit union). Drag one onto the page or click **Load it**, and the dashboard switches to that company. The files live in [`public/examples/`](public/examples) and use the same format as **Export as JSON**, so you can also drop your own export anywhere on the Settings page.

## Light and dark theme

The moon/sun button (sidebar on desktop, top bar on phones, nav on the landing page) switches themes. The choice is saved in the browser. Colors come from the tokens in `app/globals.css`, so use `bg-surface`, `text-ink`, `border-line` and friends instead of hard-coded hex values and both themes stay correct. Printed reports always use the light colors.

## AI consultant (optional Claude API key)

The AI consultant (chat button on every page) works without any setup in **built-in mode**, answering common questions from your own data.

For open-ended answers powered by Claude, create a file named `.env.local` in the project folder:

```
ANTHROPIC_API_KEY=your-key-here
```

Get a key at https://console.anthropic.com, then restart `npm run dev`. `.env.local` is git-ignored, so the key is never committed. On Vercel, add the same variable under Project Settings → Environment Variables.

Because the live site is public, the route keeps costs down: it uses `claude-sonnet-5-5` with answers capped at 2,000 tokens, and each visitor gets 15 Claude answers every 10 minutes before it falls back to the built-in answers. Set `CONSULTANT_MODEL` to use a different model.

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

### Multiple companies per account

Signed-in accounts can hold more than one company — useful for a consultant or MSP tracking several clients. Settings → **Companies** lists them, with switch, rename, add and delete. The first sign-in after upgrading an existing account copies its old single workspace in as the first company; after that, each company is its own row in `company_workspaces` (see `supabase/schema.sql`), and this browser remembers which one was open last.

### Sales demo (pitch mode)

Settings → **Sales demo** → **Start pitch demo** loads a sample company and walks through the dashboard, financial model, register, compliance and reports with talking points for a live customer pitch, then puts this browser's own data back when you end it. The script lives in `lib/salesDemo.ts`; the on-screen controller is `components/tour/SalesDemoTour.tsx`.

### Score alerts (optional email)

A Supabase Edge Function, `supabase/functions/weekly-score-alert`, emails an account when a company's score drops by 5 points or more week over week. It needs:

1. The function deployed: `supabase functions deploy weekly-score-alert`.
2. A free [Resend](https://resend.com) account and a verified sender address.
3. Two function secrets set (Supabase dashboard → Edge Functions → weekly-score-alert → Secrets): `RESEND_API_KEY` and `ALERT_FROM_EMAIL`.
4. A weekly schedule — the `cron.schedule(...)` snippet at the bottom of `supabase/schema.sql` (needs the `pg_cron` and `pg_net` extensions, turned on under Database → Extensions).

Without those set, the app and its score history work exactly as before; the function just has nothing to send from.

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
- [x] **Sales demo:** guided walkthrough for a customer pitch
- [x] **Multi-company accounts:** several companies per login, for a consultant or MSP
- [x] **Score alerts:** weekly email on a meaningful score drop
