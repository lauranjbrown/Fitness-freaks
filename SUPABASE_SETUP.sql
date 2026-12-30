-- Run this in Supabase SQL Editor after the original tables were created.
alter table public.players add column if not exists pin_hash text;
alter table public.players enable row level security;
alter table public.activities enable row level security;
-- No public policies are added. Browser access is only through Vercel API routes.
