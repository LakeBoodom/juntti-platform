-- LOPPUNÄKYMÄT JA SUOSITUKSET 1.2 (Heikki 15.12.2026, toimeksianto "Tietoniekka-Suositukset-1.2", sääntökirja 1.0).
--
-- 1) Mittaus laajenee kolmeen uuteen pilottiin (juhlat, luonto, kaupungit) ja uuteen tulosnäkymään (versio tulos-1.2).
--    Vanhat paikat 1–3 (urheilu- ja henkilöpilotti) säilyvät merkitykseltään ennallaan. Uudet paikat saavat uudet numerot:
--      7 = pääsuositus (ensimmäinen kysymys kortissa), 8 = Lisää aiheesta, 9 = Toimituksen valinta, 10 = Suosittu nyt,
--      0 = tulosnäkymä itse (tapahtuma 'tulos', nimittäjä "kaikki tulosnäkymät").
--    Uudet tapahtumat: 'tulos' (tulosnäkymä avautui), 'aloitus' (suosituksen kautta alkanut peli: ensimmäinen vastaus),
--    'toinen' (toinen vastaus = päämittarin onnistuminen), 'valmis' (pelattu loppuun).
--    nakyma_id = yhden tulosnäkymän satunnainen tunniste (ei istunto, ei henkilö): yksi onnistuminen näkymää kohden.
--    monikysymys = kortin peli on monikysymyksinen (yksitehtäväiset erotetaan), uusinta = kohde oli selaimessa jo pelattu.
-- 2) Suosittu nyt: seitsemän täyden Suomen kalenteripäivän pelikerrat lasketaan kerran päivässä tauluun suositut_7pv.
--    Testiliikenne pois (session_id testi-*, esikatselu- ja localhost-viittaajat). Pelikerrat ja eri pelaajat erikseen.
--    Funktio suositut_nyt palauttaa listan vain, kun laskenta on tuore (eilen tai tänään) ja aineistoa on tarpeeksi.
-- 3) Päämittari näkymänä seuraavaksi_paamittari (vain palvelin/SQL).

/* ── 1. Mittaus ─────────────────────────────────────────────────────────────────────────────────────────────────── */
alter table public.seuraavaksi_tapahtumat add column if not exists versio text check (length(versio) <= 20);
alter table public.seuraavaksi_tapahtumat add column if not exists saanto text check (length(saanto) <= 60);
alter table public.seuraavaksi_tapahtumat add column if not exists nakyma_id uuid;
alter table public.seuraavaksi_tapahtumat add column if not exists monikysymys boolean;
alter table public.seuraavaksi_tapahtumat add column if not exists uusinta boolean;

alter table public.seuraavaksi_tapahtumat drop constraint if exists seuraavaksi_tapahtumat_pilotti_check;
alter table public.seuraavaksi_tapahtumat add constraint seuraavaksi_tapahtumat_pilotti_check
  check (pilotti in ('urheilu', 'henkilot', 'juhlat', 'luonto', 'kaupungit'));
alter table public.seuraavaksi_tapahtumat drop constraint if exists seuraavaksi_tapahtumat_paikka_check;
alter table public.seuraavaksi_tapahtumat add constraint seuraavaksi_tapahtumat_paikka_check
  check (paikka between 0 and 12);
alter table public.seuraavaksi_tapahtumat drop constraint if exists seuraavaksi_tapahtumat_tapahtuma_check;
alter table public.seuraavaksi_tapahtumat add constraint seuraavaksi_tapahtumat_tapahtuma_check
  check (tapahtuma in ('naytto', 'klikkaus', 'tulos', 'aloitus', 'toinen', 'valmis'));

create index if not exists seuraavaksi_tapahtumat_nakyma_id on public.seuraavaksi_tapahtumat (nakyma_id) where nakyma_id is not null;

grant insert (tapahtuma, pilotti, nakyma, lahde, paikka, tyyppi, kohde, porras, versio, saanto, nakyma_id, monikysymys, uusinta)
  on public.seuraavaksi_tapahtumat to anon, authenticated;

/* ── 2. Suosittu nyt ───────────────────────────────────────────────────────────────────────────────────────────── */
create table if not exists public.suositut_7pv (
  laskettu_pvm date not null,
  jakso_alku date not null,
  jakso_loppu date not null,
  quiz_id uuid not null,
  pelit int not null,
  pelaajat int not null,
  kaikki_pelit int not null,
  primary key (laskettu_pvm, quiz_id)
);
alter table public.suositut_7pv enable row level security;
revoke all on public.suositut_7pv from anon, authenticated;

-- Jakso = seitsemän täyttä Suomen kalenteripäivää ennen laskentapäivää (esim. laskenta 15.12. → 8.–14.12.).
create or replace function public.paivita_suositut_7pv()
returns int language plpgsql security definer set search_path = public as $$
declare
  tanaan date := (now() at time zone 'Europe/Helsinki')::date;
  alku date := tanaan - 7;
  loppu date := tanaan - 1;
  rivit int;
begin
  delete from public.suositut_7pv where laskettu_pvm = tanaan or laskettu_pvm < tanaan - 14;
  with pelit as (
    select qp.quiz_id, qp.session_id
    from public.quiz_plays qp
    where qp.platform = 'tietoniekka'
      and qp.quiz_id is not null
      and (qp.played_at at time zone 'Europe/Helsinki')::date between alku and loppu
      and coalesce(qp.session_id, '') not ilike 'testi%'
      and coalesce(qp.referrer_host, '') not ilike '%vercel.app'
      and coalesce(qp.referrer_host, '') not ilike 'localhost%'
  ), kaikki as (select count(*)::int n from pelit)
  insert into public.suositut_7pv (laskettu_pvm, jakso_alku, jakso_loppu, quiz_id, pelit, pelaajat, kaikki_pelit)
  select tanaan, alku, loppu, p.quiz_id, count(*)::int, count(distinct p.session_id)::int, (select n from kaikki)
  from pelit p group by p.quiz_id;
  get diagnostics rivit = row_count;
  return rivit;
end $$;
revoke all on function public.paivita_suositut_7pv() from public, anon, authenticated;

-- Selain ei lue tätä; palvelin kutsuu anon-avaimella. Palauttaa tyhjän, jos laskenta on vanha tai aineisto niukka:
-- jaksossa vähintään p_min_kaikki pelikertaa ja kohteella vähintään p_min_pelit pelikertaa.
create or replace function public.suositut_nyt(p_n int default 20, p_min_kaikki int default 50, p_min_pelit int default 3)
returns table (quiz_id uuid, pelit int, pelaajat int, jakso_alku date, jakso_loppu date, kaikki_pelit int)
language sql stable security definer set search_path = public as $$
  with uusin as (
    select max(laskettu_pvm) d from public.suositut_7pv
  )
  select s.quiz_id, s.pelit, s.pelaajat, s.jakso_alku, s.jakso_loppu, s.kaikki_pelit
  from public.suositut_7pv s, uusin
  where s.laskettu_pvm = uusin.d
    and uusin.d >= (now() at time zone 'Europe/Helsinki')::date - 1
    and s.kaikki_pelit >= greatest(coalesce(p_min_kaikki, 50), 1)
    and s.pelit >= greatest(coalesce(p_min_pelit, 3), 1)
  order by s.pelit desc, s.pelaajat desc, s.quiz_id
  limit least(greatest(coalesce(p_n, 20), 1), 50);
$$;
revoke all on function public.suositut_nyt(int, int, int) from public;
grant execute on function public.suositut_nyt(int, int, int) to anon, authenticated;

-- Kerran päivässä 00.20 UTC (02.20/03.20 Suomen aikaa) + heti ensimmäinen laskenta.
select cron.unschedule('suositut-7pv') where exists (select 1 from cron.job where jobname = 'suositut-7pv');
select cron.schedule('suositut-7pv', '20 0 * * *', 'select public.paivita_suositut_7pv()');
select public.paivita_suositut_7pv();

/* ── 3. Päämittari (sääntökirja §6) ────────────────────────────────────────────────────────────────────────────── */
-- Kelvollinen tulosnäkymä = näkymä, jossa vähintään yksi monikysymyksinen suositus näkyi. Onnistuminen = samasta
-- näkymästä alkanut uusi peli eteni toiseen vastaukseen (enintään yksi per näkymä). Uusinnat erikseen.
create or replace view public.seuraavaksi_paamittari with (security_invoker = true) as
with nakymat as (
  select nakyma_id, min(created_at) as aika, max(pilotti) as pilotti, max(versio) as versio,
    bool_or(tapahtuma = 'naytto' and monikysymys) as kelvollinen,
    bool_or(tapahtuma = 'aloitus' and not coalesce(uusinta, false)) as aloitus,
    bool_or(tapahtuma = 'toinen' and not coalesce(uusinta, false)) as toinen,
    bool_or(tapahtuma = 'valmis' and not coalesce(uusinta, false)) as valmis,
    bool_or(tapahtuma in ('aloitus', 'toinen', 'valmis') and coalesce(uusinta, false)) as uusinta
  from public.seuraavaksi_tapahtumat
  where nakyma_id is not null
  group by nakyma_id
)
select (aika at time zone 'Europe/Helsinki')::date as paiva, pilotti, versio,
  count(*) as tulosnakymat,
  count(*) filter (where kelvollinen) as kelvolliset,
  count(*) filter (where kelvollinen and aloitus) as aloitukset,
  count(*) filter (where kelvollinen and toinen) as toiset_vastaukset,
  count(*) filter (where kelvollinen and valmis) as loppuun,
  count(*) filter (where uusinta) as uusinnat,
  round(100.0 * count(*) filter (where kelvollinen and toinen) / nullif(count(*) filter (where kelvollinen), 0), 1) as paamittari_pct
from nakymat group by 1, 2, 3;
revoke all on public.seuraavaksi_paamittari from anon, authenticated;
