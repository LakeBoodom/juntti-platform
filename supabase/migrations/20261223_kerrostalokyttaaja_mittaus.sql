-- KERROSTALOKYTTÄÄJÄN MITTAUS (Heikki 22.12.2026). EI VIELÄ AJETTU tuotantoon: ajetaan ennen julkaisua Heikin luvalla.
-- Lisää uuden pelin, passin seitsemännen merkinnän, bannerin klikkaukset sekä vihjeiden määrän ja keston. Vain laajennus:
-- vanhat rivit ja nykyisten kuuden pelin kirjaus eivät muutu. Ei henkilötietoja.
begin;

alter table public.alypelit_tapahtumat
  add column if not exists vihjeet smallint check (vihjeet between 0 and 200),
  add column if not exists kesto_s integer check (kesto_s between 0 and 86400),
  -- banneri_klikkaus: painettu nappi ja näkyvissä ollut kuva
  add column if not exists nappi text check (nappi in ('ala-rakentaa', 'kaikki-alypelit', 'muut-alypelit')),
  add column if not exists kuva text check (kuva in ('mikko', 'laura'));
grant insert (vihjeet, kesto_s, nappi, kuva) on public.alypelit_tapahtumat to anon, authenticated;

alter table public.alypelit_tapahtumat drop constraint alypelit_tapahtumat_peli_check;
alter table public.alypelit_tapahtumat add constraint alypelit_tapahtumat_peli_check check (peli in (
  'kerrostalokyttaaja', 'sanasokkelo', 'rakenna-rivi', 'etsi-virhe', 'loyda-yhteys', 'joukko', 'leffailta'));
alter table public.alypelit_tapahtumat drop constraint alypelit_tapahtumat_tapahtuma_check;
alter table public.alypelit_tapahtumat add constraint alypelit_tapahtumat_tapahtuma_check check (tapahtuma in (
  'nosto_naytto', 'nosto_avaus', 'kortti_avaus', 'aloitus', 'valmis', 'luovutus', 'keskeytys', 'uusi_kierros',
  'aihe_vaihto', 'passi_avaus', 'jako_avaus', 'jako_kanava', 'jako_vahvistettu', 'saapuminen', 'passi_taysi', 'banneri_klikkaus'));
alter table public.alypelit_tapahtumat drop constraint alypelit_tapahtumat_passi_check;
alter table public.alypelit_tapahtumat add constraint alypelit_tapahtumat_passi_check check (passi between 0 and 7);

-- Päiväraportti kaikista Älypeleistä: aloitetut, ratkaistut ja ratkaisuprosentti tasoittain. Testiliikenne pois.
-- Banneri, Älypelit-sivu ja jakolinkki erikseen: lahde = banneri | hubi / nosto | jako | muut.
create or replace view public.alypelit_paivaraportti with (security_invoker = true) as
with v as (
  select yritys_id, max(vihjeet) as vihjeet, max(kesto_s) as kesto_s
  from public.alypelit_tapahtumat where tapahtuma = 'valmis' and not testi and yritys_id is not null group by 1
)
select y.aloituspaiva as paiva, y.peli, y.taso, y.paivan_haaste, y.lahde,
  count(*) as aloitetut,
  count(*) filter (where y.valmis) as ratkaistut,
  -- "Näytä ratkaisu"
  count(*) filter (where y.luovutus and not y.valmis) as luovutetut,
  round(100.0 * count(*) filter (where y.valmis) / count(*), 1) as ratkaisu_pct,
  round(avg(v.vihjeet), 1) as vihjeita_ka,
  percentile_cont(0.5) within group (order by v.kesto_s) as kesto_s_mediaani
from public.alypelit_yritykset y left join v using (yritys_id)
group by 1, 2, 3, 4, 5;
revoke all on public.alypelit_paivaraportti from anon, authenticated;

-- Täyttyneet Älypassit ja etusivun bannerin klikkaukset päivittäin.
create or replace view public.alypelit_passi_ja_banneri with (security_invoker = true) as
select (created_at at time zone 'Europe/Helsinki')::date as paiva,
  count(*) filter (where tapahtuma = 'passi_taysi') as passeja_taynna,
  count(*) filter (where nappi = 'ala-rakentaa' and kuva = 'mikko') as ala_rakentaa_mikko,
  count(*) filter (where nappi = 'ala-rakentaa' and kuva = 'laura') as ala_rakentaa_laura,
  count(*) filter (where nappi = 'kaikki-alypelit' and kuva = 'mikko') as kaikki_alypelit_mikko,
  count(*) filter (where nappi = 'kaikki-alypelit' and kuva = 'laura') as kaikki_alypelit_laura,
  count(*) filter (where nappi = 'muut-alypelit') as muut_alypelit
from public.alypelit_tapahtumat
where not testi and tapahtuma in ('passi_taysi', 'banneri_klikkaus')
group by 1;
revoke all on public.alypelit_passi_ja_banneri from anon, authenticated;

commit;
