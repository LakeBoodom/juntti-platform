-- KARTTAPELIEN MITTAUS (Karttapelit 2.4 §10, Heikki 17.12.2026). Selain kirjoittaa (lib/karttapelit/mittaus.ts), ei lue.
-- Ei henkilötietoja: vierailu = satunnainen tunniste, joka vaihtuu 30 minuutin tauon jälkeen (sama kuin suosituksissa).
-- testi = testiliikenne (muu kuin tietoniekka.fi, automaatio, ?testi=1, testi-istunto): rivit tallentuvat erillään.
-- Jaon aloitus (jako_kanava: nappia painettu) ja vahvistettu jako (jako_vahvistettu: jakovalikko palasi onnistuneena tai
-- kopiointi onnistui) ovat eri tapahtumia; WhatsApp-jakoa ei voi vahvistaa.
create table if not exists public.karttapelit_tapahtumat (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tapahtuma text not null check (tapahtuma in (
    'nosto_naytto', 'nosto_aloitus', 'kortti_naytto', 'kortti_aloitus', 'suodatin', 'passi_avaus',
    'valinta', 'aloitus', 'valmis', 'saapuminen', 'jako_avaus', 'jako_kanava', 'jako_vahvistettu')),
  peli text check (peli in ('rajanaapurit', 'osavaltiot', 'kuntaliitos', 'junankuljettaja', 'mika-maa', 'kelikamera')),
  -- valinta/aloitus: yhteinen | alue | satunnainen | haaste; suodatin: suodattimen arvo; jako_kanava: whatsapp | jakovalikko | kopioi
  tapa text check (length(tapa) <= 40),
  alue text check (length(alue) <= 60),
  tulos boolean,
  passi_maara smallint check (passi_maara between 0 and 20),
  passi_tavoite smallint check (passi_tavoite between 0 and 20),
  jaettu boolean,
  vierailu_id text check (length(vierailu_id) <= 60),
  testi boolean not null default false
);
create index if not exists karttapelit_tapahtumat_created_at on public.karttapelit_tapahtumat (created_at);
create index if not exists karttapelit_tapahtumat_vierailu on public.karttapelit_tapahtumat (vierailu_id);

alter table public.karttapelit_tapahtumat enable row level security;
drop policy if exists karttapelit_tapahtumat_insert on public.karttapelit_tapahtumat;
create policy karttapelit_tapahtumat_insert on public.karttapelit_tapahtumat for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');
revoke all on public.karttapelit_tapahtumat from anon, authenticated;
grant insert (tapahtuma, peli, tapa, alue, tulos, passi_maara, passi_tavoite, jaettu, vierailu_id, testi)
  on public.karttapelit_tapahtumat to anon, authenticated;

-- Päätunnusluku (vain palvelin/SQL): vierailut, joilla pelattiin loppuun vähintään kaksi eri karttapeliä, ja eri
-- karttapelien keskimäärä vierailulla. Päivä = vierailun ensimmäinen tapahtuma Suomen aikaa. Testiliikenne pois.
create or replace view public.karttapelit_vierailut with (security_invoker = true) as
with v as (
  select vierailu_id, min(created_at at time zone 'Europe/Helsinki')::date as paiva,
    count(distinct peli) filter (where tapahtuma = 'aloitus') as aloitetut,
    count(distinct peli) filter (where tapahtuma = 'valmis') as pelatut,
    bool_or(jaettu) as jaetusta
  from public.karttapelit_tapahtumat
  where not testi and vierailu_id is not null
  group by vierailu_id
)
select paiva,
  count(*) filter (where aloitetut > 0) as vierailut_aloitus,
  count(*) filter (where pelatut > 0) as vierailut_valmis,
  count(*) filter (where pelatut >= 2) as vierailut_2plus,
  round(100.0 * count(*) filter (where pelatut >= 2) / nullif(count(*) filter (where pelatut > 0), 0), 1) as osuus_2plus_pct,
  round(avg(pelatut) filter (where pelatut > 0), 2) as eri_peleja_ka,
  count(*) filter (where jaetusta and aloitetut > 0) as jaetusta_aloittaneet
from v group by paiva;
revoke all on public.karttapelit_vierailut from anon, authenticated;

-- Tapahtumat päivittäin (vain palvelin/SQL): nostot, kortit, valinnat, alueet, suodattimet, passi, jako ja saapumiset.
create or replace view public.karttapelit_mittarit with (security_invoker = true) as
select (created_at at time zone 'Europe/Helsinki')::date as paiva, tapahtuma, peli, tapa, alue, tulos,
  count(*) as maara,
  round(avg(passi_maara)::numeric, 2) as passi_ka,
  round(avg(passi_tavoite)::numeric, 2) as passi_tavoite_ka
from public.karttapelit_tapahtumat
where not testi
group by 1, 2, 3, 4, 5, 6;
revoke all on public.karttapelit_mittarit from anon, authenticated;
