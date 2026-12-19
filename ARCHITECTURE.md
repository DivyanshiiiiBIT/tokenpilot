# Architecture

```mermaid
flowchart TD
  U[Visitor] --> UI[Next.js dashboard]
  UI -->|plain-English description| AI[POST /api/intake]
  AI -->|quota claim| DB[(Supabase daily usage)]
  AI --> LLM[OpenAI structured output]
  LLM --> V[Runtime schema validation]
  V --> UI
  UI --> CE[Deterministic TypeScript cost engine]
  UI -->|lead consent| LEAD[POST /api/leads]
  LEAD --> DB2[(Supabase leads)]
  UI -->|report payload| REP[POST /api/reports]
  REP --> DB3[(Supabase reports)]
  DB3 --> PUB[Public report page + OG image]
  UI -->|email + share URL| MAIL[POST /api/email-report]
  MAIL --> RESEND[Resend]
```

## Data flow

1. A visitor enters workload assumptions manually or describes one representative workload in plain English.
2. The optional intake route sends a bounded request to OpenAI with strict JSON schema output. The response is validated in TypeScript and returned as an editable draft. Failed or unavailable AI calls leave manual input available.
3. The cost engine computes estimates deterministically from the configured pricing records and workload assumptions.
4. The user can save a report. The API allow-lists report fields and stores no lead email/company in the public report object.
5. A public route renders the report; an image route creates a social preview with the monthly savings figure.
6. With a report link and consented email submission, the server stores the lead and sends the link through Resend.

## Stack rationale

Next.js App Router combines the React UI, typed API routes, server-rendered report page, and social metadata in one TypeScript project. Supabase provides hosted Postgres and row-level security. Resend handles transactional email. The cost engine is plain TypeScript so the core calculations can be tested without network access.

## Cost and latency bounds

- Intake text is capped at 2,000 characters and output at 500 tokens; requests time out after 15 seconds.
- Intake uses a small model (`gpt-4.1-mini`) and strict JSON output.
- Supabase's `claim_optimizer_llm_budget()` function atomically caps successful quota claims at 3,000 per UTC day. The configured limit is a request-count guard, not a dollar-meter; verify actual usage/cost in the OpenAI dashboard and lower the limit if needed.
- A process-local per-IP limit of 8 requests/hour is included. It is not globally consistent across serverless instances; production should use a shared Redis/Upstash limiter and provider-side spend alerts.
- The calculator itself makes no LLM calls.

## At 10,000 reports/day

Move rate limits and quotas to shared Redis/Postgres atomic counters, queue email delivery, cache immutable report reads, add database indexes/retention jobs, instrument latency/error/cost metrics, and separate intake/report workers. Add authenticated admin access for lead exports and an audit trail for pricing updates. Load-test database connection pooling and public OG image generation.
