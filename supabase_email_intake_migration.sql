-- Run once in Supabase SQL Editor. Atomic daily cap for the AI intake endpoint.
create table if not exists public.optimizer_llm_daily_usage (
  usage_date date primary key default (now() at time zone 'utc')::date,
  request_count integer not null default 0 check (request_count >= 0)
);

alter table public.optimizer_llm_daily_usage enable row level security;
revoke all on public.optimizer_llm_daily_usage from anon, authenticated, public;

create or replace function public.claim_optimizer_llm_budget()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed integer;
begin
  insert into public.optimizer_llm_daily_usage (usage_date, request_count)
  values ((now() at time zone 'utc')::date, 1)
  on conflict (usage_date) do update
    set request_count = public.optimizer_llm_daily_usage.request_count + 1
    where public.optimizer_llm_daily_usage.request_count < 3000
  returning request_count into claimed;
  return claimed is not null;
end;
$$;

revoke all on function public.claim_optimizer_llm_budget() from public;
grant execute on function public.claim_optimizer_llm_budget() to anon, authenticated;
