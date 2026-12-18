create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_slug text unique not null,
  email text not null,
  company_name text,
  role text,
  monthly_spend_band text,
  workload_json jsonb not null,
  result_json jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists reports_public_slug_idx on public.reports (public_slug);
create table if not exists public.rate_limits (
  key text primary key,
  count integer not null default 0,
  window_start timestamptz not null default now()
);