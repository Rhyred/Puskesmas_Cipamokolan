-- =============================================================================
-- GARAM-ASIK (Puskesmas Cipamokolan)
-- Migration 001: Tabel media_items, RLS Policies, dan Storage Bucket Poster
-- Jalankan file ini di Supabase SQL Editor.
-- =============================================================================

-- 1. Tabel utama materi multimedia Pojok Media GARAM-ASIK
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 60),
  type text not null check (type in ('interactive_video', 'video', 'poster')),
  category text not null,
  media_url text not null,
  thumbnail_url text,
  duration text,
  checkpoints jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indeks untuk query publik & pengurutan halaman Pojok Media
create index if not exists idx_media_items_published_sort
  on public.media_items (is_published, is_featured desc, sort_order asc, created_at desc);

-- Trigger otomatis memperbarui updated_at saat baris diubah
create or replace function public.set_media_items_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_media_items_updated_at on public.media_items;
create trigger trg_media_items_updated_at
  before update on public.media_items
  for each row
  execute function public.set_media_items_updated_at();

-- 2. Row Level Security (RLS)
alter table public.media_items enable row level security;

-- Pengunjung publik hanya dapat membaca item yang berstatus published
drop policy if exists "Publik baca media terbit" on public.media_items;
create policy "Publik baca media terbit"
  on public.media_items
  for select
  to anon, authenticated
  using (is_published = true);

-- Petugas terautentikasi dapat membaca seluruh item (termasuk draft)
drop policy if exists "Petugas baca semua media" on public.media_items;
create policy "Petugas baca semua media"
  on public.media_items
  for select
  to authenticated
  using (true);

-- Petugas terautentikasi dapat menambah, mengubah, dan menghapus media
drop policy if exists "Petugas tambah media" on public.media_items;
create policy "Petugas tambah media"
  on public.media_items
  for insert
  to authenticated
  with check (true);

drop policy if exists "Petugas ubah media" on public.media_items;
create policy "Petugas ubah media"
  on public.media_items
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Petugas hapus media" on public.media_items;
create policy "Petugas hapus media"
  on public.media_items
  for delete
  to authenticated
  using (true);

-- 3. Supabase Storage Bucket untuk file poster/leaflet (JPG, PNG, WebP, PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'garam-asik-media',
  'garam-asik-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf']
)
on conflict (id) do nothing;

-- Policy Storage: akses baca publik & unggah/kelola khusus petugas terautentikasi
drop policy if exists "Publik lihat file garam-asik-media" on storage.objects;
create policy "Publik lihat file garam-asik-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'garam-asik-media');

drop policy if exists "Petugas unggah file garam-asik-media" on storage.objects;
create policy "Petugas unggah file garam-asik-media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'garam-asik-media');

drop policy if exists "Petugas ubah file garam-asik-media" on storage.objects;
create policy "Petugas ubah file garam-asik-media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'garam-asik-media')
  with check (bucket_id = 'garam-asik-media');

drop policy if exists "Petugas hapus file garam-asik-media" on storage.objects;
create policy "Petugas hapus file garam-asik-media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'garam-asik-media');
