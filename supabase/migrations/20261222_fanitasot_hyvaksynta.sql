-- Fanitasot: tekoälyn ehdotus + ylläpitäjän hyväksyntä (18.12.2026).
--
-- Aiemmin Instagram-ajastin (pg_cron ig-julkaisu → /api/ig/ajastin) täytti puuttuvat
-- quizzes.fanitasot suoraan tekoälyllä ilman tarkistusta. Nyt:
--   1. Tekoäly kirjoittaa vain ehdotuksen tähän erilliseen tauluun (ei quizzes-tauluun,
--      jota anon voi lukea). Vasta adminin hyväksyntä kopioi tasot quizzes.fanitasot-kenttään.
--   2. Tekoälyehdotukset ovat oletuksena pois (fanitaso_asetukset.tekoaly_paalla = false).
--   3. Jokainen mallikutsu kirjataan tekoaly_kutsut-tauluun (malli, tokenit, tulos).
-- Kaikki taulut vain service rolelle (admin), ei anonille eikä kirjautuneille.

create table if not exists public.fanitaso_ehdotukset (
  quiz_id     uuid primary key references public.quizzes(id) on delete cascade,
  site_id     uuid not null references public.sites(id) on delete cascade,
  tasot       jsonb not null,
  malli       text not null,
  created_at  timestamptz not null default now()
);
create index if not exists fanitaso_ehdotukset_site_idx on public.fanitaso_ehdotukset (site_id, created_at desc);
alter table public.fanitaso_ehdotukset enable row level security;
revoke all on public.fanitaso_ehdotukset from anon, authenticated;
comment on table public.fanitaso_ehdotukset is
  'Tekoälyn fanitasoehdotus odottaa hyväksyntää. Hyväksyntä adminissa kopioi tasot quizzes.fanitasot-kenttään ja poistaa rivin.';

create table if not exists public.fanitaso_asetukset (
  site_id        uuid primary key references public.sites(id) on delete cascade,
  tekoaly_paalla boolean not null default false,
  updated_at     timestamptz not null default now()
);
alter table public.fanitaso_asetukset enable row level security;
revoke all on public.fanitaso_asetukset from anon, authenticated;
comment on table public.fanitaso_asetukset is
  'Kytkin: saako tekoäly ehdottaa fanitasoja. Puuttuva rivi = pois.';

create table if not exists public.tekoaly_kutsut (
  id             bigint generated always as identity primary key,
  site_id        uuid references public.sites(id) on delete set null,
  kayttotarkoitus text not null,
  quiz_id        uuid references public.quizzes(id) on delete set null,
  malli          text not null,
  input_tokens   integer,
  output_tokens  integer,
  ok             boolean not null,
  virhe          text,
  created_at     timestamptz not null default now()
);
create index if not exists tekoaly_kutsut_aika_idx on public.tekoaly_kutsut (kayttotarkoitus, created_at desc);
create index if not exists tekoaly_kutsut_quiz_idx on public.tekoaly_kutsut (quiz_id);
alter table public.tekoaly_kutsut enable row level security;
revoke all on public.tekoaly_kutsut from anon, authenticated;
comment on table public.tekoaly_kutsut is
  'Loki tekoälykutsuista, jotka tuottavat pelaajalle näkyvää sisältöä (malli, tokenit, onnistuiko).';
