-- Save user scan pictures metadata (path/url) in Postgres.
-- Actual binary files should be stored in Supabase Storage (ex: bucket `xenoscan-photos`).

create table if not exists public.scan_pictures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  analysis_id text,
  image_path text not null,
  image_url text,
  source text not null default 'camera',
  created_at timestamptz not null default now(),
  constraint scan_pictures_source_check check (source in ('camera', 'gallery', 'other'))
);

create index if not exists scan_pictures_user_id_idx
  on public.scan_pictures (user_id);

create index if not exists scan_pictures_analysis_id_idx
  on public.scan_pictures (analysis_id);

create index if not exists scan_pictures_created_at_idx
  on public.scan_pictures (created_at desc);

comment on table public.scan_pictures is
  'Per-user picture metadata for scans. Files live in Storage; this table stores DB references.';

alter table public.scan_pictures enable row level security;

drop policy if exists "scan_pictures_select_own" on public.scan_pictures;
create policy "scan_pictures_select_own"
  on public.scan_pictures
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "scan_pictures_insert_own" on public.scan_pictures;
create policy "scan_pictures_insert_own"
  on public.scan_pictures
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "scan_pictures_update_own" on public.scan_pictures;
create policy "scan_pictures_update_own"
  on public.scan_pictures
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "scan_pictures_delete_own" on public.scan_pictures;
create policy "scan_pictures_delete_own"
  on public.scan_pictures
  for delete
  to authenticated
  using (auth.uid() = user_id);
