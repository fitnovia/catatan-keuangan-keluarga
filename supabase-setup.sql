-- 1) Tabel
create table households (id uuid primary key default gen_random_uuid(), name text);
create table members (
  household_id uuid references households not null,
  user_id uuid references auth.users not null,
  primary key (household_id, user_id));
create table docs (
  id text primary key,
  household_id uuid references households not null,
  data jsonb not null,
  updated_at timestamptz default now());

-- 2) Keamanan: hanya anggota keluarga yang bisa baca/tulis
alter table households enable row level security;
alter table members enable row level security;
alter table docs enable row level security;
create policy "lihat keanggotaan sendiri" on members for select using (user_id = auth.uid());
create policy "keluarga akses datanya" on docs for all
  using (household_id in (select household_id from members where user_id = auth.uid()))
  with check (household_id in (select household_id from members where user_id = auth.uid()));

-- 3) Sinkron langsung antar HP
alter publication supabase_realtime add table docs;

-- 4) Daftarkan kalian berdua (jalankan SETELAH 2 user dibuat di Authentication > Users)
--    Ganti dua UUID dengan kolom "User UID" masing-masing user.
with h as (insert into households(name) values ('Keluarga') returning id)
insert into members select h.id, u from h, unnest(array['UUID-KAMU','UUID-SUAMI']::uuid[]) u;
