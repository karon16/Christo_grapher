-- =====================================================================
-- Christopher BH Portfolio — Supabase Postgres Schema & RLS Policies
-- =====================================================================
-- Run this entire script in Supabase Studio -> SQL Editor.
-- IMPORTANT: Replace 'you@example.com' below with your exact admin email
-- before running (or update the helper function `is_portfolio_admin()`).
-- =====================================================================

create extension if not exists "pgcrypto";

-- Helper: checks if the authenticated JWT belongs to the portfolio admin.
-- Replace the email literal with your Supabase Auth admin email.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    lower(auth.jwt() ->> 'email') = lower('christopherbuhendwa2000@gmail.com'),
    false
  );
$$;

-- Trigger helper to keep `updated_at` current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. site_settings (single row id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  photographer_name text not null default 'Christopher BH',
  handle text not null default '@christo_grapher',
  hero_title text not null default 'Christopher BH',
  hero_subtitle text not null default 'Monochrome Street Photography — Seoul & Pohang',
  hero_metadata text not null default 'SOUTH KOREA · ARCHIVE · 2024–2026',
  hero_caption text not null default '',
  hero_image_url text,
  hero_image_path text,
  hero_image_alt text not null default 'Monochrome street photograph by Christopher BH',
  hero_slides_json jsonb not null default '[]'::jsonb,
  about_heading text not null default 'Quiet Observation',
  artist_statement text not null default '',
  biography text not null default '',
  location text not null default 'Seoul & Pohang, South Korea',
  gear_json jsonb not null default '[]'::jsonb,
  portrait_image_url text,
  portrait_image_path text,
  portrait_image_alt text not null default 'Portrait or camera study',
  contact_email text not null default 'hello@example.com',
  instagram_url text not null default 'https://instagram.com/christo_grapher',
  colophon text not null default '',
  copyright_line text not null default '© 2026 Christopher BH. All rights reserved.',
  seo_description text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2. series (projects / photo series)
-- ---------------------------------------------------------------------
create table if not exists public.series (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  location text not null default 'Seoul',
  year text not null default '2026',
  essay text not null default '',
  cover_image_url text,
  cover_image_path text,
  cover_image_alt text not null default '',
  expected_frame_count integer not null default 0,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_series_sort_order on public.series (sort_order asc, created_at asc);

drop trigger if exists trg_series_updated_at on public.series;
create trigger trg_series_updated_at
  before update on public.series
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. photos (plates belonging to series or selected works)
-- ---------------------------------------------------------------------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  series_id uuid references public.series (id) on delete cascade,
  title text not null default '',
  plate_number text not null default '',
  caption text not null default '',
  alt_text text not null default '',
  location text not null default '',
  captured_date text not null default '',
  camera_note text not null default '',
  image_url text,
  image_path text,
  layout_span text not null default 'wide-right'
    check (layout_span in ('full', 'wide-left', 'wide-right', 'narrow-left', 'narrow-right', 'center')),
  aspect_ratio text not null default '3:2'
    check (aspect_ratio in ('3:2', '4:5', '1:1', '16:10', '2:3', '4:3')),
  is_selected boolean not null default false,
  selected_order integer not null default 0,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_photos_series_order on public.photos (series_id, sort_order asc);
create index if not exists idx_photos_selected on public.photos (is_selected, selected_order asc);

drop trigger if exists trg_photos_updated_at on public.photos;
create trigger trg_photos_updated_at
  before update on public.photos
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. exhibitions (exhibitions, screenings, publications)
-- ---------------------------------------------------------------------
create table if not exists public.exhibitions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'Solo Exhibition'
    check (type in ('Solo Exhibition', 'Group Exhibition', 'Screening', 'Publication', 'Talk')),
  venue text not null default '',
  city text not null default '',
  country text not null default 'South Korea',
  year text not null default '2026',
  dates_label text not null default '',
  status text not null default 'Past'
    check (status in ('Upcoming', 'Current', 'Past')),
  description text not null default '',
  external_url text not null default '',
  image_url text,
  image_path text,
  image_alt text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_exhibitions_order on public.exhibitions (sort_order asc, year desc);

drop trigger if exists trg_exhibitions_updated_at on public.exhibitions;
create trigger trg_exhibitions_updated_at
  before update on public.exhibitions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Row-Level Security (RLS)
-- ---------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.series enable row level security;
alter table public.photos enable row level security;
alter table public.exhibitions enable row level security;

-- site_settings policies
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admin can manage site settings" on public.site_settings;
create policy "Admin can manage site settings"
  on public.site_settings for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- series policies
drop policy if exists "Public can read published series" on public.series;
create policy "Public can read published series"
  on public.series for select
  using (published = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage series" on public.series;
create policy "Admin can manage series"
  on public.series for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- photos policies
drop policy if exists "Public can read published photos" on public.photos;
create policy "Public can read published photos"
  on public.photos for select
  using (published = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage photos" on public.photos;
create policy "Admin can manage photos"
  on public.photos for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- exhibitions policies
drop policy if exists "Public can read published exhibitions" on public.exhibitions;
create policy "Public can read published exhibitions"
  on public.exhibitions for select
  using (published = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage exhibitions" on public.exhibitions;
create policy "Admin can manage exhibitions"
  on public.exhibitions for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- ---------------------------------------------------------------------
-- 6. Storage Bucket (`portfolio-media`) + RLS Policies
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  15728640, -- 15 MB per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin can upload portfolio media" on storage.objects;
create policy "Admin can upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin can update portfolio media" on storage.objects;
create policy "Admin can update portfolio media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin can delete portfolio media" on storage.objects;
create policy "Admin can delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

-- ---------------------------------------------------------------------
-- 7. Initial Seed Data (safe to re-run)
-- ---------------------------------------------------------------------
insert into public.site_settings (
  id, photographer_name, handle, hero_title, hero_subtitle, hero_metadata,
  hero_caption, about_heading, artist_statement, biography, location, gear_json,
  contact_email, instagram_url, colophon, copyright_line, seo_description
)
values (
  1,
  'Christopher BH',
  '@christo_grapher',
  'Christopher BH',
  'Monochrome Street Photography — Seoul & Pohang',
  'SOUTH KOREA · ARCHIVE · 2024–2026',
  'Plate I — Opening study from the ongoing Seoul & Pohang monochrome archive. Replace directly inside /admin.',
  'Quiet Observation',
  'I photograph the ordinary architecture of time: corners where sunlight cuts across concrete, figures pausing before a crosswalk turns, the quiet geometry left behind when a street empties out. Working strictly in black and white removes distraction so proportion, shadow, and gesture carry the entire frame.',
  'Based between Seoul and Pohang in South Korea, Christopher BH works across digital and 35mm rangefinder film to build long-form monochrome series. Each body of work develops slowly through repetition — returning to the same intersections, coastlines, and weather patterns until individual frames begin to speak as a sequence.',
  'Seoul & Pohang, South Korea',
  '[
    {"name": "Fujifilm X-E4", "category": "Digital", "note": "Primary compact rangefinder-style body for quiet street sequences and high-contrast monochrome studies."},
    {"name": "Canonet QL19", "category": "35mm Film", "note": "Fixed-lens rangefinder used for slower coastal walks, daylight grain, and deliberate single frames."}
  ]'::jsonb,
  'hello@christopherbh.com',
  'https://instagram.com/christo_grapher',
  'Set in Cormorant Garamond and Inter. Designed as a quiet monochrome archive for the web. Photographs stored via Supabase Storage.',
  '© 2026 Christopher BH. All rights reserved.',
  'Monochrome street photography by Christopher BH (@christo_grapher), based in Seoul and Pohang, South Korea.'
)
on conflict (id) do nothing;

insert into public.series (slug, title, subtitle, location, year, essay, expected_frame_count, sort_order, published)
values
  (
    'the-fixed-frame',
    'The Fixed Frame',
    'Geometry, stillness, and repeating shadows',
    'Seoul',
    '2026',
    'Standing still turns the street into a stage. Rather than chasing movement, these frames choose a single architectural line, a corridor of shadow, or a framed opening — and wait for life to pass through it in its own time.',
    10, 0, true
  ),
  (
    'weather-over-the-city',
    'Weather Over the City',
    'Rain, haze, and shifting light across concrete',
    'Seoul',
    '2026',
    'Light in Seoul never arrives the same way twice. Fog flattens high-rises into paper cutouts; summer rain doubles the pavement; winter sun draws razor edges across glass and stone. This series watches how atmosphere edits the city.',
    8, 1, true
  ),
  (
    'by-the-sea',
    'By the Sea',
    'Breakwaters, horizon lines, and quiet distance',
    'Pohang',
    '2025–2026',
    'Along the East Sea coast in Pohang, urban geometry loosens into wind, concrete piers, and grey water. Figures shrink against wide horizons, measured by footsteps, tetrapods, and the slow interval of waves.',
    8, 2, true
  ),
  (
    'ordinary-walks',
    'Ordinary Walks',
    'Crosswalks, commuters, and brief intersections',
    'Seoul & Pohang',
    '2024–2026',
    'Most of a life happens between destinations. Shot at walking pace on both digital and 35mm film, these plates gather unguarded moments of waiting, crossing, turning a corner, and sharing pavement with strangers.',
    10, 3, true
  ),
  (
    'pohang-days-and-small-companions',
    'Pohang Days and Small Companions',
    'Daily tenderness in quiet coastal neighborhoods',
    'Pohang',
    '2025–2026',
    'A gentler register from slower days in Pohang: neighborhood alleys, warm afternoon corners, stray cats keeping watch on stone walls, and the unhurried rhythm of a port city away from the rush of the capital.',
    8, 4, true
  )
on conflict (slug) do nothing;
