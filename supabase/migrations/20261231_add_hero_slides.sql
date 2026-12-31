-- Add 3-image hero slideshow column to existing site_settings table.
-- Safe to run multiple times in Supabase Studio -> SQL Editor.
alter table public.site_settings
  add column if not exists hero_slides_json jsonb not null default '[]'::jsonb;
