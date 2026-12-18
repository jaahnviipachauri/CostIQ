-- COSTIQ: let the server role use the tables from 0001.
-- Newer Supabase projects do not grant table privileges to the API roles automatically, so without this
-- the server key gets "permission denied" (42501). Only the server role gets access, and only what the app
-- does: save and read reports, save and count consultation requests. Nothing can update or delete rows.
-- The public roles get nothing, on top of row level security having no policies.

revoke all on table public.reports, public.leads from anon, authenticated;

grant select, insert on table public.reports to service_role;
grant select, insert on table public.leads to service_role;
