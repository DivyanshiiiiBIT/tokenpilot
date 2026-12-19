-- Apply after creating optimizer_leads and optimizer_reports.
-- Reports contain only public, non-personal optimization summaries.

alter table public.optimizer_leads enable row level security;
alter table public.optimizer_reports enable row level security;

drop policy if exists "Allow lead submissions" on public.optimizer_leads;
create policy "Allow lead submissions"
on public.optimizer_leads for insert to anon, authenticated
with check (
  length(trim(name)) between 2 and 100
  and length(trim(email)) between 5 and 254
  and consent = true
);

drop policy if exists "Read shared reports" on public.optimizer_reports;
create policy "Read shared reports"
on public.optimizer_reports for select to anon, authenticated
using (expires_at is null or expires_at > now());

drop policy if exists "Create public reports" on public.optimizer_reports;
create policy "Create public reports"
on public.optimizer_reports for insert to anon, authenticated
with check (
  jsonb_typeof(report) = 'object'
  and octet_length(report::text) <= 15000
);
