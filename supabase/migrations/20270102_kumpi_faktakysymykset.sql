-- KUMPI? · KÄSIN TEHDYT KYSYMYKSET (Heikki 2.1.2027). Taulu on jo kannassa (Cowork loi sen 2.1.2027): tämä kirjaa sen
-- repoon eikä muuta olemassa olevaa. Rivit julkaisee Cowork (status draft → published) Heikin hyväksynnän jälkeen.
-- Tuotanto lukee anon-avaimella vain julkaistut rivit, esikatselu palvelimella myös luonnokset.
create table if not exists public.kumpi_faktakysymykset (
  id uuid primary key default gen_random_uuid(),
  teemat text[] not null check (array_length(teemat, 1) >= 1),
  kysymys text not null check (kysymys ~ '\[[^]]+\]' and length(kysymys) <= 90),
  oikea text not null check (length(oikea) between 1 and 40),
  vaara text not null check (length(vaara) between 1 and 40),
  oikea_fakta text check (length(oikea_fakta) <= 40),
  vaara_fakta text check (length(vaara_fakta) <= 40),
  vaikeus text not null check (vaikeus in ('helppo', 'keski', 'vaikea')),
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  avain text not null,
  yhdista_pari_id uuid unique references public.yhdista_parit(id) on delete set null,
  huomio text,
  created_at timestamptz not null default now()
);

alter table public.kumpi_faktakysymykset enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'kumpi_faktakysymykset' and policyname = 'kumpi_faktakysymykset_luku') then
    create policy kumpi_faktakysymykset_luku on public.kumpi_faktakysymykset for select to anon, authenticated using (status = 'published');
  end if;
end $$;
grant select on public.kumpi_faktakysymykset to anon, authenticated;
