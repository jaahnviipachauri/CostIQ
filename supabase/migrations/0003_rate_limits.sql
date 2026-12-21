-- COSTIQ: rate limits shared by every copy of the server.
-- On Vercel each request can reach a different server copy, so a count kept in memory protects only one of them.
-- Each row is one request: an endpoint name, a one-way hash of the caller's address (never the address itself)
-- and the time. Rows are deleted once they are older than a day, so nothing here is kept for long.
-- Only the server role can use the table and the function; row level security has no policies.

create table if not exists public.rate_limit_hits (
  scope text not null check (char_length(scope) between 1 and 40),
  key_hash text not null check (char_length(key_hash) = 64),
  hit_at timestamptz not null default now()
);

create index if not exists rate_limit_hits_lookup on public.rate_limit_hits (scope, key_hash, hit_at);
create index if not exists rate_limit_hits_age on public.rate_limit_hits (hit_at);

alter table public.rate_limit_hits enable row level security;

-- Returns true and records the request when the caller is under the limit for the window, false otherwise.
-- The advisory lock makes two simultaneous requests from the same caller count one after the other.
create or replace function public.take_rate_limit(
  p_scope text,
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  recent integer;
begin
  if p_limit < 1 or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid rate limit';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_scope || ':' || p_key_hash, 0));

  delete from public.rate_limit_hits where hit_at < now() - interval '1 day';

  select count(*) into recent
  from public.rate_limit_hits
  where scope = p_scope
    and key_hash = p_key_hash
    and hit_at > now() - make_interval(secs => p_window_seconds);

  if recent >= p_limit then
    return false;
  end if;

  insert into public.rate_limit_hits (scope, key_hash) values (p_scope, p_key_hash);
  return true;
end;
$$;

revoke all on table public.rate_limit_hits from anon, authenticated;
grant select, insert, delete on table public.rate_limit_hits to service_role;

revoke all on function public.take_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.take_rate_limit(text, text, integer, integer) to service_role;
