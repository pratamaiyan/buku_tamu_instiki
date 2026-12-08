-- =============================================================
-- Skema Buku Tamu INSTIKI
-- Jalankan seluruh isi file ini di Supabase: SQL Editor > New query > Run.
-- Aman dijalankan ulang.
-- =============================================================

create table if not exists public.buku_tamu (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  nama           text not null check (char_length(trim(nama)) between 1 and 100),
  instansi       text not null check (char_length(trim(instansi)) between 1 and 150),
  keperluan      text not null check (char_length(trim(keperluan)) between 1 and 200),
  bertemu_dengan text check (char_length(bertemu_dengan) <= 100),
  no_hp          text check (char_length(no_hp) <= 20)
);

create index if not exists buku_tamu_created_at_idx
  on public.buku_tamu (created_at desc);

-- -------------------------------------------------------------
-- Keamanan
-- Siapa pun (pengunjung tanpa login) boleh menulis buku tamu dan
-- membaca daftar tamu. Kolom no_hp dan bertemu_dengan TIDAK bisa
-- dibaca publik; hanya terlihat di dashboard Supabase.
-- -------------------------------------------------------------

alter table public.buku_tamu enable row level security;

drop policy if exists "Publik boleh mengisi buku tamu" on public.buku_tamu;
create policy "Publik boleh mengisi buku tamu"
  on public.buku_tamu for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Publik boleh melihat daftar tamu" on public.buku_tamu;
create policy "Publik boleh melihat daftar tamu"
  on public.buku_tamu for select
  to anon, authenticated
  using (true);

-- Batasi kolom yang boleh dibaca dan ditulis lewat API.
grant usage on schema public to anon, authenticated;
revoke all on public.buku_tamu from anon, authenticated;

grant select (id, created_at, nama, instansi, keperluan)
  on public.buku_tamu to anon, authenticated;

grant insert (nama, instansi, keperluan, bertemu_dengan, no_hp)
  on public.buku_tamu to anon, authenticated;
