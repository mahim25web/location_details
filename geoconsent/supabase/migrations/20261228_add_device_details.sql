alter table public.visitor_locations
  add column if not exists device_type text not null default 'Unknown',
  add column if not exists device_model text not null default 'Not provided',
  add column if not exists operating_system text not null default 'Unknown',
  add column if not exists browser text not null default 'Unknown';
