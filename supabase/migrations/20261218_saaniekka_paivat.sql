-- Eilen Suomessa (14.12.2026): päättyneen päivän sään ääripäät, yksi rivi päivässä. EI AJETTU – odottaa Heikin lupaa.
-- rivit = lib/saaniekka/paiva.ts PaivaRivi[] (suure, lukema, asemat kuntineen). Havainnot: Ilmatieteen laitos, CC BY 4.0.
-- Anon näkee päivän vasta seuraavan aamun julkaisuhetkestä (klo 5.30), kun päivän molemmat kierrokset ovat päättyneet.
create table if not exists saaniekka_paivat (
  pvm date primary key,
  rivit jsonb not null check (jsonb_typeof(rivit) = 'array' and jsonb_array_length(rivit) > 0),
  julkaistaan timestamptz not null,
  luotu timestamptz not null default now()
);
alter table saaniekka_paivat enable row level security;
create policy "Päättyneet päivät näkyvät" on saaniekka_paivat for select to anon, authenticated using (julkaistaan <= now());
