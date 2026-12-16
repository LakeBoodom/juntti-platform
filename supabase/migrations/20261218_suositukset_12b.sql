-- SUOSITUKSET 1.2b — laajennus kaikkiin kokoelmiin ja mittauksen tarkennus (Heikki 16.12.2026).
--
-- 1) Uusi tulosnäkymä kaikissa kokoelmissa: pilotti 'yleinen' (pilotit juhlat, luonto ja kaupungit säilyvät omina).
--    kokoelma = lähdevisan kotikokoelma (visanKoti: esim. urheilu, musiikki, nostalgia), jotta mittaus jaetaan kokoelmittain.
-- 2) Vierailu: vierailu_id = selaimen satunnainen tunniste, joka vaihtuu 30 minuutin tauon jälkeen (ei henkilö, ei istunto
--    palvelimella). vierailun_visa = monesko loppuun pelattu visa tällä vierailulla (tulos-tapahtumassa).
-- 3) Testiliikenne: testi = true esikatselussa, localhostissa, automaatioselaimessa (navigator.webdriver) ja testiistunnoissa
--    (session_id testi-*, localStorage tn_testi). Kaikki raporttinäkymät rajaavat testiliikenteen pois.
-- 4) Nopeat vastaajat: kortti lasketaan nähdyksi myös klikkauksesta (selain kirjaa lisäksi naytto-tapahtuman ennen
--    klikkausta, jos sekunnin näyttöraja ei ehtinyt täyttyä). Päämittarin nimittäjä ei menetä nopeita pelaajia.

alter table public.seuraavaksi_tapahtumat add column if not exists kokoelma text check (length(kokoelma) <= 40);
alter table public.seuraavaksi_tapahtumat add column if not exists vierailu_id uuid;
alter table public.seuraavaksi_tapahtumat add column if not exists vierailun_visa smallint check (vierailun_visa between 1 and 500);
alter table public.seuraavaksi_tapahtumat add column if not exists testi boolean not null default false;

alter table public.seuraavaksi_tapahtumat drop constraint if exists seuraavaksi_tapahtumat_pilotti_check;
alter table public.seuraavaksi_tapahtumat add constraint seuraavaksi_tapahtumat_pilotti_check
  check (pilotti in ('urheilu', 'henkilot', 'juhlat', 'luonto', 'kaupungit', 'yleinen'));

grant insert (kokoelma, vierailu_id, vierailun_visa, testi) on public.seuraavaksi_tapahtumat to anon, authenticated;

create index if not exists seuraavaksi_tapahtumat_vierailu on public.seuraavaksi_tapahtumat (vierailu_id) where vierailu_id is not null;

/* ── Päämittari kokoelmittain ───────────────────────────────────────────────────────────────────────────────────── */
-- Kelvollinen tulosnäkymä = vähintään yksi monikysymyksinen suositus näkyi tai sitä klikattiin. Onnistuminen = samasta
-- näkymästä alkanut uusi peli eteni toiseen vastaukseen (enintään yksi per näkymä). Uusinnat ja testiliikenne erikseen.
drop view if exists public.seuraavaksi_paamittari;
create view public.seuraavaksi_paamittari with (security_invoker = true) as
with nakymat as (
  select nakyma_id, min(created_at) as aika, max(pilotti) as pilotti, max(kokoelma) as kokoelma, max(versio) as versio,
    bool_or(tapahtuma in ('naytto', 'klikkaus') and monikysymys) as kelvollinen,
    bool_or(tapahtuma = 'aloitus' and not coalesce(uusinta, false)) as aloitus,
    bool_or(tapahtuma = 'toinen' and not coalesce(uusinta, false)) as toinen,
    bool_or(tapahtuma = 'valmis' and not coalesce(uusinta, false)) as valmis,
    bool_or(tapahtuma in ('aloitus', 'toinen', 'valmis') and coalesce(uusinta, false)) as uusinta
  from public.seuraavaksi_tapahtumat
  where nakyma_id is not null and not testi
  group by nakyma_id
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, pilotti, kokoelma, versio,
  count(*) as tulosnakymat,
  count(*) filter (where kelvollinen) as kelvolliset,
  count(*) filter (where kelvollinen and aloitus) as aloitukset,
  count(*) filter (where kelvollinen and toinen) as toiset_vastaukset,
  count(*) filter (where kelvollinen and valmis) as loppuun,
  count(*) filter (where uusinta) as uusinnat,
  round(100.0 * count(*) filter (where kelvollinen and toinen) / nullif(count(*) filter (where kelvollinen), 0), 1) as paamittari_pct
from nakymat group by 1, 2, 3, 4;
revoke all on public.seuraavaksi_paamittari from anon, authenticated;

/* ── Suppilo kokoelmittain ja suosituspaikoittain ───────────────────────────────────────────────────────────────── */
-- Paikat: 7 pääsuositus, 8 Lisää aiheesta, 9 Toimituksen valinta, 10 Suosittu nyt. Kukin vaihe enintään kerran per näkymä.
create or replace view public.seuraavaksi_suppilo with (security_invoker = true) as
with p as (
  select nakyma_id, paikka, min(created_at) as aika, max(pilotti) as pilotti, max(kokoelma) as kokoelma,
    bool_or(tapahtuma in ('naytto', 'klikkaus')) as nakyi,
    bool_or(tapahtuma = 'klikkaus') as klikkaus,
    bool_or(tapahtuma = 'aloitus' and not coalesce(uusinta, false)) as aloitus,
    bool_or(tapahtuma = 'toinen' and not coalesce(uusinta, false)) as toinen,
    bool_or(tapahtuma = 'valmis' and not coalesce(uusinta, false)) as valmis
  from public.seuraavaksi_tapahtumat
  where nakyma_id is not null and paikka between 7 and 10 and not testi
  group by nakyma_id, paikka
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, pilotti, kokoelma, paikka,
  count(*) filter (where nakyi) as nakivat,
  count(*) filter (where klikkaus) as klikkasivat,
  count(*) filter (where aloitus) as aloittivat,
  count(*) filter (where toinen) as toinen_vastaus,
  count(*) filter (where valmis) as pelasivat_loppuun
from p group by 1, 2, 3, 4;
revoke all on public.seuraavaksi_suppilo from anon, authenticated;

/* ── Visoja vierailua kohden ────────────────────────────────────────────────────────────────────────────────────── */
-- Vierailu kirjataan sen ensimmäisen tulosnäkymän päivälle ja kokoelmalle. visoja = loppuun pelatut visat (tulosnäkymät).
create or replace view public.seuraavaksi_vierailut with (security_invoker = true) as
with v as (
  select vierailu_id, min(created_at) as aika,
    (array_agg(kokoelma order by created_at))[1] as ensimmainen_kokoelma,
    count(distinct nakyma_id) as visoja
  from public.seuraavaksi_tapahtumat
  where tapahtuma = 'tulos' and vierailu_id is not null and not testi
  group by vierailu_id
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, ensimmainen_kokoelma as kokoelma,
  count(*) as vierailut,
  round(avg(visoja), 2) as visoja_keskimaarin,
  count(*) filter (where visoja >= 2) as vahintaan_kaksi
from v group by 1, 2;
revoke all on public.seuraavaksi_vierailut from anon, authenticated;
