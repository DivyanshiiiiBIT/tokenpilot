# Final submission checklist

- [ ] Add `OPENAI_API_KEY`, `RESEND_API_KEY`, and a verified `RESEND_FROM_EMAIL` in local/deployment environment settings.
- [ ] Run `supabase/migrations/202612190002_email_intake_budget.sql` in Supabase SQL Editor.
- [ ] Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` after extracting this patch.
- [ ] Test the AI parser with real inputs and confirm inferred fields are reviewed before calculation.
- [ ] Test email delivery to an address you control; verify sender domain in Resend.
- [ ] Verify the report link and OG image in a logged-out browser.
- [ ] Audit each database model price and tier against official sources; complete PRICING_SOURCES.md and MODEL_TIERS.md.
- [ ] Add true screenshots, demo recording, live deployment URL, public GitHub URL, and actual customer conversations.
- [ ] Complete BUILD_LOG.md and RETRO.md using actual dates, hours, commits, and experiences.
- [ ] Extend dashboard to multiple workload lines before claiming that assignment requirement is complete.
