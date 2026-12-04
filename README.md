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

## AI consultant (optional Claude API key)

The AI consultant (chat button on every page) works without any setup in **built-in mode**, answering common questions from your own data.

For open-ended answers powered by Claude, create a file named `.env.local` in the project folder:

```
ANTHROPIC_API_KEY=your-key-here
```

Get a key at https://console.anthropic.com, then restart `npm run dev`. `.env.local` is git-ignored, so the key is never committed. Each question costs a few cents.

## Roadmap

- [x] **Phase 1 — Foundation:** dashboard, navigation, branding, reusable components
- [x] **Risk assessment engine:** questionnaire, weighted scoring, control mapping
- [x] **Financial risk analysis:** expected annual loss, mitigation cost, security ROI
- [x] **Risk register:** add, edit and track risks; import assessment gaps
- [x] **AI consultant:** risk explanations, remediation advice, executive summaries
- [x] **Compliance readiness:** NIST CSF 2.0, ISO 27001:2022 and SOC 2 mapped from the assessment (estimate, not an audit)
- [x] **PDF reports:** printable board report (score, exposure, fixes, register, compliance) saved via the browser's Save as PDF
- [ ] **Backend:** authentication, database (Supabase), saved assessments
- [ ] **Deploy:** Vercel, documentation, public demo
- [ ] **Sales demo:** guided walkthrough for a customer pitch
