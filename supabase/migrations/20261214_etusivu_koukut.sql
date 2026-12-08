-- Etusivun Tiesitkö?-koukut omaan tauluun (6.12.2026).
-- Koukku = olemassa oleva visakysymys + kuva, joka näyttää kysymyksen aiheen (ei vastausta).
-- kuva null → visan korttikuva. teema + alkaa..paattyy: teemakaudella koukkua painotetaan (70 %),
-- muulloin se on tavallinen koukku. questions.hook synkronoidaan tähän tauluun julkaisun yhteydessä
-- (OG-koukut, lib/koukku.ts).
create table if not exists public.etusivu_koukut (
  question_id uuid primary key references public.questions(id) on delete cascade,
  kuva text,
  kuva_pos text,
  teema text,
  alkaa date,
  paattyy date,
  created_at timestamptz not null default now()
);

alter table public.etusivu_koukut enable row level security;

drop policy if exists "etusivu_koukut_luku" on public.etusivu_koukut;
create policy "etusivu_koukut_luku" on public.etusivu_koukut
  for select to anon, authenticated using (true);
