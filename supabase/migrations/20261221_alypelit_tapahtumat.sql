-- ÄLYPELIEN MITTAUS (Älypelit 1.0 / 04-MITTAUS, Heikki 18.12.2026). Ajettu tuotantoon 18.12.2026 (Heikin lupa, julkaisu 19.12.).
-- Selain kirjoittaa (lib/alypelit/mittaus.ts), ei lue. Ei henkilötietoja: vierailu = satunnainen tunniste (30 min tauko
-- vaihtaa), yritys_id = selaimen luoma kierroksen tunniste. testi = testiliikenne (muu kuin tietoniekka.fi, automaatio,
-- ?testi=1, testi-istunto). Kertaluonteiset tapahtumat (aloitus, valmis, luovutus, keskeytys) yksilöivä indeksi estää
-- tuplakirjauksen päivityksestä ja paluusta (kaksoiskappale palauttaa 409, selain ohittaa sen).
-- Aloitus = ensimmäinen merkityksellinen siirto (sijoitus, virheen valinta, ryhmä- tai parivalinta, henkilön sijoitus,
-- Sanasokkelon ensimmäinen askel). Vihje ja sivulataus eivät ole aloituksia.
create table if not exists public.alypelit_tapahtumat (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tapahtuma text not null check (tapahtuma in (
    'nosto_naytto', 'nosto_avaus', 'kortti_avaus', 'aloitus', 'valmis', 'luovutus', 'keskeytys', 'uusi_kierros',
    'aihe_vaihto', 'passi_avaus', 'jako_avaus', 'jako_kanava', 'jako_vahvistettu', 'saapuminen')),
  peli text check (peli in ('sanasokkelo', 'rakenna-rivi', 'etsi-virhe', 'loyda-yhteys', 'joukko', 'leffailta')),
  yritys_id text check (length(yritys_id) <= 60),
  tehtava text check (length(tehtava) <= 200),
  versio smallint,
  aihe text check (length(aihe) <= 60),
  taso text check (length(taso) <= 20),
  -- hubi | nosto | kokoelma | jako | suora | tulos
  lahde text check (length(lahde) <= 20),
  kokoelma text check (length(kokoelma) <= 60),
  -- päivän haasteen päivä (Suomen aika); null = vapaa peli tai oma aihe
  haaste_paiva date,
  pisteet smallint check (pisteet between 0 and 20),
  max smallint check (max between 0 and 20),
  -- jako_kanava / jako_vahvistettu: whatsapp | jakovalikko | kopioi
  kanava text check (length(kanava) <= 20),
  tulos_mukana boolean,
  passi smallint check (passi between 0 and 6),
  vierailu_id text check (length(vierailu_id) <= 60),
  testi boolean not null default false
);
create index if not exists alypelit_tapahtumat_created_at on public.alypelit_tapahtumat (created_at);
create index if not exists alypelit_tapahtumat_vierailu on public.alypelit_tapahtumat (vierailu_id);
create unique index if not exists alypelit_tapahtumat_kerran on public.alypelit_tapahtumat (yritys_id, tapahtuma)
  where yritys_id is not null and tapahtuma in ('aloitus', 'valmis', 'luovutus', 'keskeytys');

alter table public.alypelit_tapahtumat enable row level security;
drop policy if exists alypelit_tapahtumat_insert on public.alypelit_tapahtumat;
create policy alypelit_tapahtumat_insert on public.alypelit_tapahtumat for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');
revoke all on public.alypelit_tapahtumat from anon, authenticated;
grant insert (tapahtuma, peli, yritys_id, tehtava, versio, aihe, taso, lahde, kokoelma, haaste_paiva, pisteet, max, kanava,
  tulos_mukana, passi, vierailu_id, testi) on public.alypelit_tapahtumat to anon, authenticated;

-- Yritykset (vain palvelin/SQL): yksi rivi per yritys_id. Aloituspäivä = aloituksen Suomen päivä. Testiliikenne pois.
create or replace view public.alypelit_yritykset with (security_invoker = true) as
select yritys_id,
  min(peli) as peli, min(aihe) as aihe, min(taso) as taso, min(lahde) as lahde, min(kokoelma) as kokoelma,
  bool_or(haaste_paiva is not null) as paivan_haaste,
  min(vierailu_id) as vierailu_id,
  (min(created_at) filter (where tapahtuma = 'aloitus') at time zone 'Europe/Helsinki')::date as aloituspaiva,
  bool_or(tapahtuma = 'valmis') as valmis,
  bool_or(tapahtuma = 'luovutus') as luovutus,
  max(pisteet) filter (where tapahtuma in ('valmis', 'luovutus')) as pisteet,
  max(max) filter (where tapahtuma in ('valmis', 'luovutus')) as max
from public.alypelit_tapahtumat
where not testi and yritys_id is not null
group by yritys_id
having bool_or(tapahtuma = 'aloitus');
revoke all on public.alypelit_yritykset from anon, authenticated;

-- Päämittari: loppuun pelattujen osuus aloitetuista yrityksistä aloituspäivän mukaan; luovutukset erikseen.
-- Erottelu pelimuodon, aiheen, tason ja lähteen (hubi / nosto / kokoelma / jako / suora) mukaan, otoskoko mukana.
create or replace view public.alypelit_lapaisy with (security_invoker = true) as
select aloituspaiva, peli, aihe, taso, lahde, kokoelma, paivan_haaste,
  count(*) as aloitetut,
  count(*) filter (where valmis) as loppuun,
  count(*) filter (where luovutus and not valmis) as luovutetut,
  round(100.0 * count(*) filter (where valmis) / nullif(count(*), 0), 1) as lapaisy_pct,
  round(avg(pisteet::numeric / nullif(max, 0)) filter (where valmis), 2) as tulos_ka
from public.alypelit_yritykset
group by 1, 2, 3, 4, 5, 6, 7;
revoke all on public.alypelit_lapaisy from anon, authenticated;

-- Jatkomittari: vähintään kaksi eri Älypeliä aloittaneiden vierailujen osuus vähintään yhden aloittaneista
-- (uusinta samassa pelimuodossa ei ole uusi pelimuoto).
create or replace view public.alypelit_vierailut with (security_invoker = true) as
with v as (
  select vierailu_id, min(aloituspaiva) as paiva, count(distinct peli) as eri_peleja,
    count(distinct peli) filter (where valmis) as loppuun_peleja
  from public.alypelit_yritykset where vierailu_id is not null group by vierailu_id
)
select paiva,
  count(*) as vierailut_aloitus,
  count(*) filter (where eri_peleja >= 2) as vierailut_2plus,
  round(100.0 * count(*) filter (where eri_peleja >= 2) / nullif(count(*), 0), 1) as osuus_2plus_pct,
  round(avg(loppuun_peleja), 2) as loppuun_peleja_ka
from v group by paiva;
revoke all on public.alypelit_vierailut from anon, authenticated;

-- Suppilo ja muut tapahtumat päivittäin (nosto → avaus → aloitus, aiheen vaihto, passi, jako).
create or replace view public.alypelit_mittarit with (security_invoker = true) as
select (created_at at time zone 'Europe/Helsinki')::date as paiva, tapahtuma, peli, lahde, kanava, tulos_mukana,
  count(*) as maara, count(distinct vierailu_id) as vierailuja
from public.alypelit_tapahtumat
where not testi
group by 1, 2, 3, 4, 5, 6;
revoke all on public.alypelit_mittarit from anon, authenticated;
