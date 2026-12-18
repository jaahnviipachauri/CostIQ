-- COSTIQ: shared reports and Meterline consultation requests.
-- Row level security is on and no policies are defined, so the public (anon) key can neither read nor write
-- these tables. Only the server, with SUPABASE_SECRET_KEY, can. Reports are read through the app's own
-- public serializer; leads are never exposed by any route.

create table if not exists public.reports (
  id text primary key check (id ~ '^[2-9a-km-np-z]{14}$'),
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  dedupe_key text not null,
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 200),
  company text check (char_length(company) <= 120),
  role text check (char_length(role) <= 80),
  monthly_spend text,
  interest text,
  message text check (char_length(message) <= 1000),
  report_id text references public.reports (id) on delete set null,
  consent_at timestamptz not null,
  context jsonb
);

create index if not exists leads_dedupe_idx on public.leads (dedupe_key, created_at desc);

alter table public.reports enable row level security;
alter table public.leads enable row level security;

-- Reports cannot be changed once written, even by the server key.
create or replace function public.reports_are_immutable() returns trigger language plpgsql as $$
begin
  raise exception 'reports cannot be changed';
end $$;

drop trigger if exists reports_no_update on public.reports;
create trigger reports_no_update before update on public.reports
  for each row execute function public.reports_are_immutable();
