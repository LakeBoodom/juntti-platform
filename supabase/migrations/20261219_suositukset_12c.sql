-- SUOSITUKSET 1.2c — mittauksen kattavuus (Heikki 16.12.2026, julkaisua edeltävät tarkistukset).
--
-- Vain tietovisapelaaja (/visa/…) kirjaa suositellun pelin aloituksen, toisen vastauksen ja loppuun pelaamisen.
-- Muihin pelimuotoihin (Kumpi?, Järjestä, kuvavisat, karttapelit …) ja henkilösivuille vievät suositukset näkyvät ja niitä
-- klikataan, mutta jatkoa ei vielä mitata. Ne erotetaan raportoinnissa omaksi ryhmäkseen, jotta ne eivät vääristä
-- suositusten toimivuuden arviointia:
--   mitattava   = kohteen aloitus ja toinen vastaus voidaan mitata (kohde on /visa/…). Vanhoilla riveillä null → tyyppi = 'visa'.
--   kohde_polku = kohteen polun ensimmäinen osa (visa, kumpi, jarjesta, henkilo, kuvavisa, peli …).

alter table public.seuraavaksi_tapahtumat add column if not exists mitattava boolean;
alter table public.seuraavaksi_tapahtumat add column if not exists kohde_polku text check (length(kohde_polku) <= 20);
grant insert (mitattava, kohde_polku) on public.seuraavaksi_tapahtumat to anon, authenticated;

/* ── Päämittari kokoelmittain ───────────────────────────────────────────────────────────────────────────────────── */
-- Kelvollinen tulosnäkymä = vähintään yksi MITATTAVA monikysymyksinen suositus näkyi tai sitä klikattiin.
-- Onnistuminen = samasta näkymästä alkanut suositeltu visa eteni toiseen vastaukseen (enintään yksi per näkymä).
-- paamittari_pct: nimittäjästä pois näkymät, joista pelaaja siirtyi mittaamattomaan kohteeseen eikä edennyt mitattavassa
-- toiseen vastaukseen (lopputulos tuntematon). paamittari_raaka_pct: kaikki kelvolliset nimittäjässä (alaraja).
drop view if exists public.seuraavaksi_paamittari;
create view public.seuraavaksi_paamittari with (security_invoker = true) as
with t as (
  select *, coalesce(mitattava, tyyppi = 'visa') as mit from public.seuraavaksi_tapahtumat
  where nakyma_id is not null and not testi
), nakymat as (
  select nakyma_id, min(created_at) as aika, max(pilotti) as pilotti, max(kokoelma) as kokoelma, max(versio) as versio,
    bool_or(tapahtuma in ('naytto', 'klikkaus') and monikysymys and mit) as kelvollinen,
    bool_or(tapahtuma in ('naytto', 'klikkaus') and not mit) as mittaamaton_nakyi,
    bool_or(tapahtuma = 'klikkaus' and not mit) as mittaamaton_klikkaus,
    bool_or(tapahtuma = 'aloitus' and not coalesce(uusinta, false)) as aloitus,
    bool_or(tapahtuma = 'toinen' and not coalesce(uusinta, false)) as toinen,
    bool_or(tapahtuma = 'valmis' and not coalesce(uusinta, false)) as valmis,
    bool_or(tapahtuma in ('aloitus', 'toinen', 'valmis') and coalesce(uusinta, false)) as uusinta
  from t group by nakyma_id
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, pilotti, kokoelma, versio,
  count(*) as tulosnakymat,
  count(*) filter (where kelvollinen) as kelvolliset,
  count(*) filter (where kelvollinen and aloitus) as aloitukset,
  count(*) filter (where kelvollinen and toinen) as toiset_vastaukset,
  count(*) filter (where kelvollinen and valmis) as loppuun,
  count(*) filter (where uusinta) as uusinnat,
  count(*) filter (where not kelvollinen and mittaamaton_nakyi) as vain_mittaamattomia,
  count(*) filter (where mittaamaton_klikkaus) as siirtyi_mittaamattomaan,
  round(100.0 * count(*) filter (where kelvollinen and toinen)
    / nullif(count(*) filter (where kelvollinen and (toinen or not mittaamaton_klikkaus)), 0), 1) as paamittari_pct,
  round(100.0 * count(*) filter (where kelvollinen and toinen) / nullif(count(*) filter (where kelvollinen), 0), 1) as paamittari_raaka_pct
from nakymat group by 1, 2, 3, 4;
revoke all on public.seuraavaksi_paamittari from anon, authenticated;
comment on view public.seuraavaksi_paamittari is
  'Suositukset 1.2 päämittari: suositellun visan toiseen vastaukseen edenneet / tulosnäkymät, joissa näkyi mitattava monikysymyksinen suositus. paamittari_pct ilman mittaamattomaan kohteeseen siirtyneitä, paamittari_raaka_pct kaikilla. Testiliikenne pois.';

/* ── Suppilo kokoelmittain, suosituspaikoittain ja mitattavuuden mukaan ─────────────────────────────────────────── */
-- Paikat: 7 pääsuositus, 8 Lisää aiheesta, 9 Toimituksen valinta, 10 Suosittu nyt. Mittaamattomilla kohteilla aloitus,
-- toinen vastaus ja loppuun ovat null (ei tiedossa), eivät nolla.
drop view if exists public.seuraavaksi_suppilo;
create view public.seuraavaksi_suppilo with (security_invoker = true) as
with p as (
  select nakyma_id, paikka, coalesce(mitattava, tyyppi = 'visa') as mitattava,
    min(created_at) as aika, max(pilotti) as pilotti, max(kokoelma) as kokoelma, max(tyyppi) as tyyppi,
    bool_or(tapahtuma in ('naytto', 'klikkaus')) as nakyi,
    bool_or(tapahtuma = 'klikkaus') as klikkaus,
    bool_or(tapahtuma = 'aloitus' and not coalesce(uusinta, false)) as aloitus,
    bool_or(tapahtuma = 'toinen' and not coalesce(uusinta, false)) as toinen,
    bool_or(tapahtuma = 'valmis' and not coalesce(uusinta, false)) as valmis
  from public.seuraavaksi_tapahtumat
  where nakyma_id is not null and paikka between 7 and 10 and not testi
  group by nakyma_id, paikka, coalesce(mitattava, tyyppi = 'visa')
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, pilotti, kokoelma, paikka, mitattava,
  count(*) filter (where nakyi) as nakivat,
  count(*) filter (where klikkaus) as klikkasivat,
  case when mitattava then count(*) filter (where aloitus) end as aloittivat,
  case when mitattava then count(*) filter (where toinen) end as toinen_vastaus,
  case when mitattava then count(*) filter (where valmis) end as pelasivat_loppuun
from p group by 1, 2, 3, 4, 5;
revoke all on public.seuraavaksi_suppilo from anon, authenticated;
comment on view public.seuraavaksi_suppilo is
  'Suositukset 1.2 suppilo: näki → klikkasi → aloitti → toinen vastaus → loppuun per päivä, kokoelma, paikka (7 pää, 8 Lisää aiheesta, 9 Toimituksen valinta, 10 Suosittu nyt) ja mitattavuus. Mittaamattomilla kohteilla jatkovaiheet null.';

/* ── Mittauksen kattavuus kohteen mukaan ─────────────────────────────────────────────────────────────────────────── */
create or replace view public.seuraavaksi_kattavuus with (security_invoker = true) as
with p as (
  select nakyma_id, paikka, kohde, min(created_at) as aika, max(kokoelma) as kokoelma,
    coalesce(max(kohde_polku), case when max(tyyppi) = 'visa' then 'visa' else 'peli?' end) as kohde_polku,
    bool_or(coalesce(mitattava, tyyppi = 'visa')) as mitattava,
    bool_or(tapahtuma in ('naytto', 'klikkaus')) as nakyi,
    bool_or(tapahtuma = 'klikkaus') as klikkaus
  from public.seuraavaksi_tapahtumat
  where nakyma_id is not null and paikka between 7 and 10 and not testi
  group by nakyma_id, paikka, kohde
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, kokoelma, paikka, kohde_polku, mitattava,
  count(*) filter (where nakyi) as nakyi, count(*) filter (where klikkaus) as klikattiin
from p group by 1, 2, 3, 4, 5;
revoke all on public.seuraavaksi_kattavuus from anon, authenticated;
comment on view public.seuraavaksi_kattavuus is
  'Suositukset 1.2 mittauksen kattavuus: montako suositusta näkyi ja klikattiin kohteen tyypin (polun alku) mukaan ja onko jatko mitattavissa. Nyt mitattava vain /visa/.';

/* ── Visoja vierailua kohden: tarkka määritelmä ─────────────────────────────────────────────────────────────────── */
comment on view public.seuraavaksi_vierailut is
  'Vierailu = yhden selaimen suositustapahtumien jakso: localStorage tn_vierailu antaa satunnaisen tunnisteen, joka vaihtuu, kun edellisestä kirjatusta suositustapahtumasta (tulos, näyttö, klikkaus, aloitus, toinen vastaus, valmis) on yli 30 min. Ei henkilö eikä kirjautuminen: eri selain, laite tai yksityisikkuna = eri vierailu. visoja = vierailun aikana loppuun pelatut visat, joista syntyi uusi tulosnäkymä 1.2 (vanha tulosnäkymä, henkilöhaaste, lasten visat ja muut pelimuodot eivät kirjaa, joten ne eivät näy luvussa). Mukana vain vierailut, joissa on vähintään yksi tällainen tulosnäkymä. visoja_keskimaarin = keskiarvo vierailua kohden, vahintaan_kaksi = vierailut, joissa ≥ 2 visaa. Vierailu kirjataan ensimmäisen tulosnäkymän päivälle ja kokoelmalle. Testiliikenne pois.';
