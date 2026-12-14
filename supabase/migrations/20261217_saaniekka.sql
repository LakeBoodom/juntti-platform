-- Sääniekka (14.12.2026): päivän kierrokset ja pelikerrat. EI AJETA ennen Heikin lupaa; esikatselu toimii ilman taulua.
--
-- saaniekka_kierrokset: yksi rivi vuoroa kohti (aamu klo 5, ilta klo 18 Suomen aikaa). Rivi on muuttumaton, kun se on tehty:
-- kaikki pelaavat samat kysymykset samoilla lukemilla. tehtavat = kuusi tehtävää, kussakin kuusi asemaa ja lukemat
-- (lib/saaniekka/saa.ts Tehtava). Havainnot: Ilmatieteen laitos, avoin data, CC BY 4.0.
-- Anon näkee kierroksen vasta julkaisuhetkestä (klo 5.30 ja 18.30). Kirjoitus vain palvelinroolilla.
create table if not exists saaniekka_kierrokset (
  pvm date not null,
  slotti text not null check (slotti in ('aamu', 'ilta')),
  havaittu timestamptz not null,
  julkaistaan timestamptz not null,
  versio smallint not null default 1,
  tehtavat jsonb not null check (jsonb_typeof(tehtavat) = 'array' and jsonb_array_length(tehtavat) = 6),
  luotu timestamptz not null default now(),
  primary key (pvm, slotti),
  check (julkaistaan > havaittu)
);
create index if not exists saaniekka_kierrokset_havaittu_idx on saaniekka_kierrokset (havaittu desc);
alter table saaniekka_kierrokset enable row level security;
create policy "Julkaistut kierrokset näkyvät" on saaniekka_kierrokset for select to anon, authenticated using (julkaistaan <= now());

-- Pelikerrat yhteiseen tilastotauluun (lib/pelimuotoPelit.ts): avain = '2026-12-28-aamu', oikein = täysosumat, yhteensa = 6,
-- pisteet 0–600, taso = 'ensi/2' tai 'uusinta/0' (luku = käytetyt vihjeet). Lista = kannan nykyiset arvot 14.12.2026 + saaniekka.
alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check
  check (pelimuoto = any (array['kuvavisa', 'aanivisa', 'jarjesta', 'jarjesta_oma', 'ikajarjestys', 'tanaan', 'aikamatka', 'paivan_visa', 'kaksi_totta', 'saaniekka']));
