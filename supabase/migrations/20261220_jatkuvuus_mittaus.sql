-- PELAAMISEN JATKUVUUS: YHTENÄINEN MITTAUS (Heikki 20.12.2026). Ajettu tuotantoon 20.12.2026 Heikin pyynnöstä
-- ("Toteuta ehdottamasi jatkuvuus_vierailut-näkymä. Yhtenäistä eri pelimuotojen mittaus ...").
--
-- 1) peli_tapahtumat: kaikkien pelimuotojen aloitus (ensimmäinen vastaus tai siirto) ja valmis (kierros loppuun).
--    Selain kirjoittaa (lib/pelimittaus.ts), ei lue. Ei henkilötietoja: session_id = satunnainen selaintunniste (sama
--    kuin pelikerroissa), vierailu_id vaihtuu 30 minuutin tauon jälkeen. testi = esikatselu, localhost, automaatio, ?testi=1.
-- 2) testiselaimet: omat testiselaimet (sivu /testiselain). Rekisteröity selain jää pois raporteista taannehtivasti.
--    Suuri pelimäärä EI ole peruste poistaa pelaajaa (Heikki 20.12.2026).
-- 3) Näkymät (vain palvelin/SQL): jatkuvuus_pelit (yhtenäinen rivi per tapahtuma), jatkuvuus_vierailut (rivi per
--    vierailu), jatkuvuus_viikko (viikkoseuranta). Ennen ensimmäistä oikeaa peli_tapahtumat-riviä luvut tulevat vanhoista
--    pelikertatauluista, joten trendi jatkuu katkeamatta. Vanhoissa tauluissa aloitus on vain tietovisalla
--    (kysymys_vastaukset) ja Kumpi?:llä; Kumpi?-kierros on valmis vasta 10. vastauksesta (putki: katkennut vastaus).

create table if not exists public.peli_tapahtumat (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tapahtuma text not null check (tapahtuma in ('aloitus', 'valmis')),
  pelimuoto text not null check (length(pelimuoto) between 1 and 40),
  kohde text check (length(kohde) <= 120),
  kierros_id text not null check (length(kierros_id) <= 60),
  ilman_aloitusta boolean,
  session_id text check (length(session_id) <= 60),
  vierailu_id text check (length(vierailu_id) <= 60),
  entry text check (length(entry) <= 60),
  referrer_host text check (length(referrer_host) <= 120),
  landing_path text check (length(landing_path) <= 300),
  oikein smallint check (oikein between 0 and 1000),
  yhteensa smallint check (yhteensa between 1 and 1000),
  testi boolean not null default false
);
create index if not exists peli_tapahtumat_created_at on public.peli_tapahtumat (created_at);
create index if not exists peli_tapahtumat_session on public.peli_tapahtumat (session_id, created_at);
create unique index if not exists peli_tapahtumat_kerran on public.peli_tapahtumat (kierros_id, tapahtuma);

alter table public.peli_tapahtumat enable row level security;
drop policy if exists peli_tapahtumat_insert on public.peli_tapahtumat;
create policy peli_tapahtumat_insert on public.peli_tapahtumat for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');
revoke all on public.peli_tapahtumat from anon, authenticated;
grant insert (tapahtuma, pelimuoto, kohde, kierros_id, ilman_aloitusta, session_id, vierailu_id, entry, referrer_host,
  landing_path, oikein, yhteensa, testi) on public.peli_tapahtumat to anon, authenticated;

create table if not exists public.testiselaimet (
  session_id text primary key check (length(session_id) between 8 and 60),
  lisatty timestamptz not null default now(),
  nimi text check (length(nimi) <= 40)
);
alter table public.testiselaimet enable row level security;
drop policy if exists testiselaimet_insert on public.testiselaimet;
create policy testiselaimet_insert on public.testiselaimet for insert to anon, authenticated
  with check (lisatty > now() - interval '1 minute' and lisatty < now() + interval '1 minute');
revoke all on public.testiselaimet from anon, authenticated;
grant insert (session_id, nimi) on public.testiselaimet to anon, authenticated;

-- Yhtenäinen tapahtumarivi. lahde: 'mittaus' = peli_tapahtumat, 'vanha' = pelikertataulut ennen mittauksen alkua.
create or replace view public.jatkuvuus_pelit with (security_invoker = true) as
with raja as (
  select coalesce(min(created_at), 'infinity'::timestamptz) as alku
  from public.peli_tapahtumat where not testi and tapahtuma = 'valmis'
),
uusi as (
  select created_at as aika, session_id, pelimuoto, tapahtuma, entry, 'mittaus'::text as lahde
  from public.peli_tapahtumat where not testi
),
kv as (
  select session_id, quiz_id, created_at,
    case when created_at - lag(created_at) over (partition by session_id, quiz_id order by created_at) <= interval '30 min'
      then 0 else 1 end as uusi_yritys
  from public.kysymys_vastaukset
),
vanha as (
  select played_at, session_id, 'tietovisa', 'valmis', entry from public.quiz_plays where platform = 'tietoniekka'
  union all select created_at, session_id, 'tietovisa', 'aloitus', null from kv where uusi_yritys = 1
  union all select played_at, session_id, pelimuoto, 'valmis', entry from public.pelimuoto_pelit
  union all select played_at, session_id, 'tupla', 'valmis', entry from public.tupla_pelit
  union all select played_at, session_id, case when aihe = 'kelikamera' then 'kelikamera' else 'mika_maa' end, 'valmis', entry
    from public.vihjepeli_pelit where not coalesce(esikatselu, false)
  union all select played_at, session_id, 'rajanaapurit', 'valmis', entry from public.rajanaapurit_pelit
  union all select played_at, session_id, 'kuntaliitos', 'valmis', entry from public.kuntaliitos_pelit
  union all select played_at, session_id, 'junankuljettaja', 'valmis', entry from public.junankuljettaja_pelit
  union all select played_at, session_id, 'vaalipiiriketju', 'valmis', entry from public.vaalipiiriketju_pelit
  union all select created_at, session_id, 'kumpi', 'aloitus', null from public.kumpi_vastaukset where kysymys_nro = 1
  union all select created_at, session_id, 'kumpi', 'valmis', null from public.kumpi_vastaukset
    where (pelitapa in ('kierros', 'paivan') and kysymys_nro = 10) or (pelitapa = 'putki' and not oikein)
)
select u.aika, u.session_id, u.pelimuoto, u.tapahtuma, u.entry, u.lahde
from (
  select * from uusi
  union all
  select v.played_at, v.session_id, v.pelimuoto, v.tapahtuma, v.entry, 'vanha' from vanha v(played_at, session_id, pelimuoto, tapahtuma, entry), raja
  where v.played_at < raja.alku
) u
where u.session_id is not null and u.session_id <> 'anonymous' and u.session_id not like 'testi%'
  and not exists (select 1 from public.testiselaimet t where t.session_id = u.session_id);
revoke all on public.jatkuvuus_pelit from anon, authenticated;

-- Vierailu = saman selaimen tapahtumat, joiden väli on enintään 30 minuuttia. Vierailu lasketaan pelaavaksi, kun siinä
-- on vähintään yksi aloitus tai valmis. palaava = selaimella oli pelitapahtumia aiempana Suomen päivänä.
create or replace view public.jatkuvuus_vierailut with (security_invoker = true) as
with p as (
  select *, case when aika - lag(aika) over (partition by session_id order by aika) <= interval '30 min' then 0 else 1 end as uusi
  from public.jatkuvuus_pelit
),
w as (select *, sum(uusi) over (partition by session_id order by aika) as vierailu_nro from p),
v as (
  select session_id, vierailu_nro,
    min(aika) as alku,
    max(aika) as loppu,
    count(*) filter (where tapahtuma = 'aloitus') as aloitetut,
    count(*) filter (where tapahtuma = 'valmis') as valmiit,
    count(distinct pelimuoto) filter (where tapahtuma = 'valmis') as eri_muotoja_valmiit,
    count(distinct pelimuoto) as eri_muotoja,
    (array_agg(pelimuoto order by aika))[1] as ensimmainen_pelimuoto,
    (array_agg(entry order by aika) filter (where entry is not null))[1] as entry,
    bool_and(lahde = 'mittaus') as mitattu
  from w group by session_id, vierailu_nro
)
select v.*,
  (v.alku at time zone 'Europe/Helsinki')::date as paiva,
  date_trunc('week', v.alku at time zone 'Europe/Helsinki')::date as viikko,
  coalesce(v.entry = 'suora', false) as suora,
  exists (
    select 1 from v v2 where v2.session_id = v.session_id
      and (v2.alku at time zone 'Europe/Helsinki')::date < (v.alku at time zone 'Europe/Helsinki')::date
  ) as palaava
from v;
revoke all on public.jatkuvuus_vierailut from anon, authenticated;

-- Viikkoseuranta (Heikki 20.12.2026): ≥ 2, ≥ 3 ja ≥ 5 loppuun pelattua peliä, pelimuodon vaihto, suoraan saapuneiden
-- jatko, palaavat pelaajat sekä aloitetut ja loppuun pelatut. Viikko alkaa maanantaina (Suomen aika).
create or replace view public.jatkuvuus_viikko with (security_invoker = true) as
select viikko,
  count(*) as vierailut,
  count(*) filter (where valmiit >= 1) as pelaavat_vierailut,
  round(100.0 * count(*) filter (where valmiit >= 2) / nullif(count(*) filter (where valmiit >= 1), 0), 1) as vah2_pct,
  round(100.0 * count(*) filter (where valmiit >= 3) / nullif(count(*) filter (where valmiit >= 1), 0), 1) as vah3_pct,
  round(100.0 * count(*) filter (where valmiit >= 5) / nullif(count(*) filter (where valmiit >= 1), 0), 1) as vah5_pct,
  round(avg(valmiit) filter (where valmiit >= 1), 2) as valmiit_ka,
  round(100.0 * count(*) filter (where eri_muotoja_valmiit >= 2) / nullif(count(*) filter (where valmiit >= 1), 0), 1) as muoto_vaihtui_pct,
  count(*) filter (where suora and valmiit >= 1) as suorat_vierailut,
  round(100.0 * count(*) filter (where suora and valmiit >= 2) / nullif(count(*) filter (where suora and valmiit >= 1), 0), 1) as suorat_vah2_pct,
  count(distinct session_id) as pelaajat,
  count(distinct session_id) filter (where palaava) as palaavat_pelaajat,
  round(100.0 * count(distinct session_id) filter (where palaava) / nullif(count(distinct session_id), 0), 1) as palaavat_pct,
  sum(aloitetut) as aloitetut,
  sum(valmiit) as valmiit,
  round(100.0 * sum(valmiit) filter (where mitattu) / nullif(sum(aloitetut) filter (where mitattu), 0), 1) as lapaisy_pct,
  bool_and(mitattu) as kokonaan_mitattu
from public.jatkuvuus_vierailut
group by viikko
order by viikko;
revoke all on public.jatkuvuus_viikko from anon, authenticated;
