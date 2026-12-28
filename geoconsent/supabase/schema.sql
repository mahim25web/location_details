create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.visitor_locations (
  id uuid primary key default gen_random_uuid(),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  accuracy double precision not null check (accuracy > 0 and accuracy < 'infinity'),
  device_type text not null default 'Unknown',
  device_model text not null default 'Not provided',
  operating_system text not null default 'Unknown',
  browser text not null default 'Unknown',
  consented_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
alter table public.admins enable row level security;
alter table public.visitor_locations enable row level security;
create function public.is_admin() returns boolean language sql security definer set search_path = ''
  as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
create policy "admin read" on public.visitor_locations for select to authenticated using (public.is_admin());
create policy "admin delete" on public.visitor_locations for delete to authenticated using (public.is_admin());
create extension if not exists pg_cron;
select cron.schedule('purge-locations', '*/15 * * * *', 'delete from public.visitor_locations where expires_at <= now()');
