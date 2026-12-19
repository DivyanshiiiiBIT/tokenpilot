# TokenPilot — LLM Cost Intelligence

TokenPilot helps engineering teams estimate LLM API spend and compare deterministic optimization scenarios such as model choice, prompt caching, batch processing, routing, and committed capacity. It is built for founders and engineers who want a quick, editable view of their LLM workload economics without creating an account.

## Demo and screenshots

- Live deployment: **Add your deployed URL after deployment.**
- Demo video: **Add your own recording URL.**
- Screenshots: add at least three genuine screenshots to `docs/screenshots/` (landing page, dashboard/results, shared report) and link them here. Do not submit placeholders as screenshots.

## Features

- Editable workload assumptions and browser persistence.
- Deterministic cost calculations and model comparisons.
- Savings breakdown for optimization levers.
- Supabase-backed lead capture and public report storage.
- Public report URL with Open Graph/Twitter large-image preview.
- Optional plain-English intake using OpenAI structured output; manual entry remains available.
- Optional report email delivery through Resend.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set the environment variables below. Never commit `.env.local` or expose provider keys in browser code.

| Variable | Required for | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Leads and reports | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Leads and reports | Supabase publishable/anon key; RLS must remain enabled |
| `OPENAI_API_KEY` | AI intake only | Server-side OpenAI key; manual entry works without it |
| `RESEND_API_KEY` | Email only | Server-side Resend API key |
| `RESEND_FROM_EMAIL` | Email only | Sender identity verified in Resend |

Run the SQL in `supabase_email_intake_migration.sql` in Supabase SQL Editor after the existing schema and report-policy migrations. The SQL adds an atomic 3,000-call/day intake quota. The endpoint also applies a per-process IP limit of 8 requests/hour; for multi-instance production, replace this in-memory limiter with a shared Redis/Upstash limiter.

## Commands

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Deploy

Import the repository into Vercel, add the environment variables above to the Production environment, run the Supabase SQL migrations, and deploy. Configure the Resend sender domain before testing email. Set the deployed URL in the project submission form only after checking the public URL from a logged-out browser.

## Decisions and trade-offs

1. **Next.js App Router + TypeScript:** one typed codebase supports UI, server routes, report pages, and metadata; this is more cohesive than a separate API server for this project size.
2. **Deterministic cost engine:** pricing arithmetic and recommendation logic stay in code rather than an LLM, so estimates are repeatable and testable.
3. **Supabase with publishable key and RLS:** avoids exposing a service-role key; public report data is allow-listed and contact fields are excluded.
4. **AI intake is optional:** structured extraction can reduce form friction, but the manual form remains usable if the key is absent or the model fails.
5. **Resend is a server-side integration:** email credentials never reach the client; delivery depends on a verified sender and configured account.

## Known limitations to resolve before claiming production readiness

- Audit every model price against its official pricing page and record the date in `PRICING_SOURCES.md`. Database seed values/sample fallback rates are not independently verified by this repository.
- The current dashboard UI is a single-workload calculator; the assignment asks for multiple workload lines. Extend the UI and aggregate calculation before claiming that requirement is complete.
- The current process-local IP limiter is not shared across serverless instances. Replace it with a shared limiter for production.
- Add your real screenshots, demo video, deployment URL, six-day build log, and truthful retrospective before submission.
- Obtain and document three genuine customer conversations if required by the assignment; do not fabricate them.
## Deployment

**Live Website:** https://tokenpilot-delta.vercel.app/

## Lighthouse Audit

Mobile Lighthouse results (19 December 2026):

| Category | Score | Target | Status |
|---|---:|---:|---|
| Performance | 60 | 85+ | Needs improvement |
| Accessibility | 97 | 90+ | Passed |
| Best Practices | 100 | 90+ | Passed |
| SEO | 100 | — | Passed |

Performance optimisation remains an area for improvement.

## Screenshots

Add at least three screenshots of:
1. Homepage
2. Workload analysis / AI intake
3. Results and cost optimisation report

## Demo Video

[Add your project demo video link here]

## Screenshots

The following screenshots showcase TokenPilot's user interface and its core features, from the landing page to AI workload analysis and cost optimisation.

### 1. Homepage
![Homepage](screenshots/Screenshot%202026-12-19%20190316.png)

### 2. Platform Overview
![Platform Overview](screenshots/Screenshot%202026-12-19%20190342.png)

### 3. AI Workload Input
![AI Workload Input](screenshots/Screenshot%202026-12-19%20190405.png)

### 4. Workload Details
![Workload Details](screenshots/Screenshot%202026-12-19%20190426.png)

### 5. Model Configuration
![Model Configuration](screenshots/Screenshot%202026-12-19%20190457.png)

### 6. AI Cost Analysis
![AI Cost Analysis](screenshots/Screenshot%202026-12-19%20190518.png)

### 7. Model Comparison
![Model Comparison](screenshots/Screenshot%202026-12-19%20190541.png)

### 8. Model Recommendations
![Model Recommendations](screenshots/Screenshot%202026-12-19%20190604.png)

### 9. Cost Optimisation
![Cost Optimisation](screenshots/Screenshot%202026-12-19%20190624.png)

### 10. Savings Overview
![Savings Overview](screenshots/Screenshot%202026-12-19%20190654.png)

### 11. Generated Report
![Generated Report](screenshots/Screenshot%202026-12-19%20190717.png)

### 12. Lead Capture
![Lead Capture](screenshots/Screenshot%202026-12-19%20190734.png)

## Demo Video

[Watch the TokenPilot Demo](ADD_YOUR_DEMO_VIDEO_LINK_HERE)

