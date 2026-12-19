-- KAHVITAUKO 1.1 — pilotin tietomalli (18.12.2026).
-- AJETTU TUOTANTOON 19.12.2026 Heikin luvalla (Supabase-migraatio kahvitauko_pilotti_20261219). Kansio supabase/kahvitauko/
-- on supabase/migrations/:n ulkopuolella, koska pilotti ja sen palautus pidetään yhdessä. Testattu paikallisessa testikannassa (supabase/kahvitauko/testi/). Palautus: 20261219_kahvitauko_pilotti_palautus.sql.
-- Sopimus: docs/KAHVITAUKO_TIETOMALLI.md.
--
-- Periaatteet:
--  * Päivän visa 2.0:n taulut, tarkistusfunktiot ja triggerit (20261218_paivan_visa_2.sql) säilyvät ennallaan.
--    Tämä tiedosto vain lisää: uudet sarakkeet, omat triggerit (kt_-etuliite) ja omat taulut.
--  * Hyväksyntävaatimus säilyy: päivä näkyy pelaajalle vain, kun tila = 'julkaistu' ja pvm <= Helsingin tämä päivä (RLS).
--  * Automaatio ei kirjoita paivan_visa_kysymykset-tauluun. Se kirjoittaa vain kahvitauko_ehdotukset-tauluun (service role).
--    Ehdotus viedään päivään vain funktiolla kt_vie_ehdotus, joka kunnioittaa lukituksia ja korvausten estoa.
--  * Ei kosketa schedule_rules-, quizzes- eikä Instagram-tauluihin.

begin;

-- ── 1. Painostunniste ─────────────────────────────────────────────────────────────────────────────────────────────
-- Kysymysten versio on rivikohtainen eikä kata koko painosta, joten julkaistu päivä saa oman pysyvän tunnisteen.
-- Tunniste syntyy hyväksyttäessä (luonnos → julkaistu) ja poistuu, jos hyväksyntä perutaan. Julkaistu päivä on jo
-- valmiiksi lukittu (pv_kysymykset_tarkista hylkää muutokset), joten tunniste vastaa aina samaa sisältöä.
alter table public.paivan_visa_paivat
  add column if not exists painos uuid,
  add column if not exists korvaukset_estetty boolean not null default false;
create unique index if not exists paivan_visa_paivat_painos_uniq on public.paivan_visa_paivat (painos) where painos is not null;

create or replace function public.kt_paivat_painos()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if new.tila = 'julkaistu' then
    if tg_op = 'INSERT' or old.tila <> 'julkaistu' or old.painos is null then
      new.painos := gen_random_uuid();
    else
      new.painos := old.painos;            -- myöhäinen ajo tai uusinta ei vaihda julkaistun painoksen tunnistetta
    end if;
  else
    new.painos := null;
  end if;
  return new;
end $$;
drop trigger if exists kt_paivat_painos on public.paivan_visa_paivat;
-- Nimi kt_ < pv_: ajetaan ennen 2.0:n omaa BEFORE-triggeriä.
create trigger kt_paivat_painos before insert or update on public.paivan_visa_paivat
  for each row execute function public.kt_paivat_painos();

-- ── 2. Kannen kohdistus (kansi.kohdistus, versio 1) ────────────────────────────────────────────────────────────────
-- {"versio":1, "paajuttu":1, "nauha":4, "laatat":[5,3]}: kunkin noston kysymysnumero 1–6 (7 on loppupeli, ei nostoa).
-- 2.0:n kansivalidaattori ohittaa tuntemattomat avaimet, joten kenttä mahtuu kansi-jsonbiin ilman muutosta.
-- Vanha kansi ilman kohdistusta = tavallinen aloitusnappi. Numeroa ei koskaan päätellä otsikosta tai järjestyksestä.
create or replace function public.kt_kohdistuksen_virheet(k jsonb)
returns text[] language plpgsql immutable set search_path = public, pg_temp as $$
declare
  v text[] := '{}';
  ko jsonb := k->'kohdistus';
  nrot int[] := '{}';
  n jsonb;
  laattoja int := coalesce(jsonb_array_length(case when jsonb_typeof(k->'laatat') = 'array' then k->'laatat' end), 0);
begin
  if ko is null or jsonb_typeof(ko) = 'null' then return v; end if;
  if jsonb_typeof(ko) <> 'object' then return array['Kohdistus: pitää olla olio']; end if;
  if coalesce(ko->>'versio', '') <> '1' then v := v || text 'Kohdistus: tuntematon versio (tuettu: 1)'; return v; end if;
  if exists (select 1 from jsonb_object_keys(ko) a where a not in ('versio', 'paajuttu', 'nauha', 'laatat')) then
    v := v || text 'Kohdistus: tuntematon avain';
  end if;
  -- pääjuttu
  if jsonb_typeof(ko->'paajuttu') <> 'number' or (ko->>'paajuttu')::numeric not in (1, 2, 3, 4, 5, 6) then
    v := v || text 'Kohdistus: pääjutun numero 1–6 puuttuu';
  else nrot := nrot || (ko->>'paajuttu')::int; end if;
  -- nauha
  if ko ? 'nauha' and jsonb_typeof(ko->'nauha') <> 'null' then
    if k->'nauha' is null or jsonb_typeof(k->'nauha') = 'null' then v := v || text 'Kohdistus: kannessa ei ole nauhaa';
    elsif jsonb_typeof(ko->'nauha') <> 'number' or (ko->>'nauha')::numeric not in (1, 2, 3, 4, 5, 6) then v := v || text 'Kohdistus: nauhan numero 1–6';
    else nrot := nrot || (ko->>'nauha')::int; end if;
  end if;
  -- laatat: yksi numero kutakin kannen laattaa kohden, samassa järjestyksessä
  if ko ? 'laatat' and jsonb_typeof(ko->'laatat') <> 'null' then
    if jsonb_typeof(ko->'laatat') <> 'array' or jsonb_array_length(ko->'laatat') <> laattoja then
      v := v || format('Kohdistus: laattoja %s, numeroita pitää olla yhtä monta', laattoja);
    else
      for n in select * from jsonb_array_elements(ko->'laatat') loop
        if jsonb_typeof(n) <> 'number' or n::text::numeric not in (1, 2, 3, 4, 5, 6) then v := v || text 'Kohdistus: laatan numero 1–6';
        else nrot := nrot || n::text::int; end if;
      end loop;
    end if;
  elsif laattoja > 0 then
    v := v || text 'Kohdistus: laattojen numerot puuttuvat';
  end if;
  if (select count(*) from unnest(nrot)) <> (select count(distinct x) from unnest(nrot) x) then
    v := v || text 'Kohdistus: sama kysymys kahdessa nostossa';
  end if;
  return v;
end $$;

create or replace function public.kt_paivat_kohdistus()
returns trigger language plpgsql set search_path = public, pg_temp as $$
declare v text[];
begin
  if new.kansi is null then return new; end if;
  v := kt_kohdistuksen_virheet(new.kansi);
  if array_length(v, 1) > 0 then
    raise exception 'Kahvitauko %: %', new.pvm, array_to_string(v, '; ') using errcode = 'check_violation';
  end if;
  return new;
end $$;
drop trigger if exists kt_paivat_kohdistus on public.paivan_visa_paivat;
create trigger kt_paivat_kohdistus before insert or update of kansi on public.paivan_visa_paivat
  for each row execute function public.kt_paivat_kohdistus();

-- ── 3. Lukitut paikat ──────────────────────────────────────────────────────────────────────────────────────────────
-- Toimittaja lukitsee kohdan adminissa. Lukittua kohtaa ei voi korvata automaation ehdotuksella (kt_vie_ehdotus),
-- eikä sen sisältöä voi muuttaa avaamatta lukitusta samassa päivityksessä (eli vain ihminen adminissa).
alter table public.paivan_visa_kysymykset add column if not exists lukittu boolean not null default false;

create or replace function public.kt_kysymykset_lukitus()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if old.lukittu and new.lukittu and (
       new.juonto is distinct from old.juonto or new.kysymys is distinct from old.kysymys
    or new.vaihtoehdot is distinct from old.vaihtoehdot or new.oikea is distinct from old.oikea
    or new.selitys is distinct from old.selitys or new.peli is distinct from old.peli
    or new.kuva is distinct from old.kuva or new.jatko is distinct from old.jatko
    or new.lahde_url is distinct from old.lahde_url or new.lahde_nimi is distinct from old.lahde_nimi
    or new.teksti is distinct from old.teksti or new.aihe is distinct from old.aihe) then
    raise exception 'Kahvitauko % kysymys %: kohta on lukittu', new.pvm, new.nro using errcode = 'check_violation';
  end if;
  return new;
end $$;
drop trigger if exists kt_kysymykset_lukitus on public.paivan_visa_kysymykset;
create trigger kt_kysymykset_lukitus before update on public.paivan_visa_kysymykset
  for each row execute function public.kt_kysymykset_lukitus();

-- ── 4. Kytkimet ────────────────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.kahvitauko_kytkimet (
  avain text primary key check (avain in ('nakyvyys', 'uutisajo', 'automaattivalinta', 'etusivun_nosto')),
  paalla boolean not null default false,
  muutettu_at timestamptz not null default now(),
  muuttaja text
);
insert into public.kahvitauko_kytkimet (avain) values ('nakyvyys'), ('uutisajo'), ('automaattivalinta'), ('etusivun_nosto')
  on conflict (avain) do nothing;
alter table public.kahvitauko_kytkimet enable row level security;   -- ei politiikoita: vain service role
revoke all on public.kahvitauko_kytkimet from anon, authenticated;

-- Pelaajan sivu kysyy vain pilotin näkyvyyttä ja etusivun nostoa; muut kytkimet eivät näy julkisesti.
create or replace function public.kahvitauko_julkinen_kytkin(k text)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select paalla from kahvitauko_kytkimet where avain = k and k in ('nakyvyys', 'etusivun_nosto')), false)
$$;
revoke all on function public.kahvitauko_julkinen_kytkin(text) from public;
grant execute on function public.kahvitauko_julkinen_kytkin(text) to anon, authenticated, service_role;

-- ── 5. Ajoloki ja kulut ────────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.kahvitauko_ajot (
  id uuid primary key default gen_random_uuid(),
  pvm date not null,                          -- painos, jota ajo koskee
  tyyppi text not null check (tyyppi in ('uutisajo', 'varmistus', 'valinta', 'varapainos')),
  tila text not null default 'kaynnissa' check (tila in ('kaynnissa', 'valmis', 'epaonnistui', 'pysaytetty', 'kulukatto', 'ohitettu')),
  alkoi timestamptz not null default now(),
  paattyi timestamptz,
  kesto_ms integer,
  malli text,                                  -- null = ei mallikutsuja (esim. tallennettu aineisto)
  kutsuja integer not null default 0,
  syote_tokenit integer not null default 0,
  tuotos_tokenit integer not null default 0,
  hakuja integer not null default 0,
  hinta_usd numeric(10, 4),                    -- null = tuntematon kulu (ei arvata)
  hintatieto_pvm date,                         -- hinnaston päiväys, jolla hinta laskettiin
  aineisto text not null default 'elava' check (aineisto in ('elava', 'tallennettu')),
  virhe text,
  tiedot jsonb not null default '{}'::jsonb
);
create index if not exists kahvitauko_ajot_pvm on public.kahvitauko_ajot (pvm, alkoi desc);
-- Samanaikaiset ajot: yksi käynnissä oleva ajo per päivä ja tyyppi.
create unique index if not exists kahvitauko_ajot_yksi_kaynnissa on public.kahvitauko_ajot (pvm, tyyppi) where tila = 'kaynnissa';
alter table public.kahvitauko_ajot enable row level security;
revoke all on public.kahvitauko_ajot from anon, authenticated;

-- ── 6. Ehdotukset (varjo) ──────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.kahvitauko_ehdotukset (
  id uuid primary key default gen_random_uuid(),
  ajo_id uuid references public.kahvitauko_ajot(id) on delete set null,
  pvm date not null,
  nro smallint not null check (nro in (1, 2)),         -- pilotissa vain ajankohtaiset paikat 1–2
  tila text not null default 'ehdotus' check (tila in ('ehdotus', 'hylatty', 'valittu', 'viety', 'vanhentunut')),
  sisalto jsonb not null,                              -- kysymysrivin kentät (juonto, kysymys, vaihtoehdot, oikea, selitys, aihe, lahde_nimi, lahde_url, jatko, kuva…)
  kansi_muutos jsonb,                                  -- ehdotettu nosto (pääjuttu/nauha/laatta) samalle numerolle
  lahteet jsonb not null default '[]'::jsonb,          -- [{url, nimi, ensisijainen, julkaistu_at, haettu_at, tapahtuma_at, vaite, kohta}]
  riippumattomia smallint not null default 0,          -- riippumattomat vahvistukset (sama tiedote kahdessa lehdessä = 1)
  tarkistukset jsonb not null default '{}'::jsonb,     -- {vuodot, pituudet, toistot, vaihtoehdot, aika, kansi, …}
  hylkays text,                                        -- syy, jos tila = hylatty
  yhdistelma text check (yhdistelma in ('alkuperainen', 'vaihto1', 'vaihto2', 'molemmat')),
  pisteet numeric(5, 2),
  created_at timestamptz not null default now(),
  viety_at timestamptz,
  vieja text
);
create index if not exists kahvitauko_ehdotukset_pvm on public.kahvitauko_ehdotukset (pvm, created_at desc);
alter table public.kahvitauko_ehdotukset enable row level security;
revoke all on public.kahvitauko_ehdotukset from anon, authenticated;

-- ── 7. Tapahtumaloki (varapainos, julkaisuvirhe, hälytykset) ──────────────────────────────────────────────────────
create table if not exists public.kahvitauko_tapahtumat (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  pvm date not null,
  tyyppi text not null check (tyyppi in ('varapainos_kaytossa', 'varapainos_puuttuu', 'julkaisuvirhe', 'kriittinen', 'pysaytys', 'palautus')),
  viesti text,
  kuitattu_at timestamptz
);
-- Pelaajan sivu kirjaa varapainoksen käytön kerran päivässä (ei roskapostia julkiselta avaimelta).
create unique index if not exists kahvitauko_tapahtumat_kerran on public.kahvitauko_tapahtumat (pvm, tyyppi) where tyyppi = 'varapainos_kaytossa';
alter table public.kahvitauko_tapahtumat enable row level security;
revoke all on public.kahvitauko_tapahtumat from anon, authenticated;

create or replace function public.kahvitauko_kirjaa_varapainos(p date, naytetty date)
returns void language sql volatile security definer set search_path = public, pg_temp as $$
  insert into kahvitauko_tapahtumat (pvm, tyyppi, viesti)
  select p, 'varapainos_kaytossa', format('Päivälle %s ei ollut hyväksyttyä painosta; näytettiin %s', p, naytetty)
  where p = helsinki_tanaan() and naytetty < p
  on conflict do nothing
$$;
revoke all on function public.kahvitauko_kirjaa_varapainos(date, date) from public;
grant execute on function public.kahvitauko_kirjaa_varapainos(date, date) to anon, authenticated, service_role;

-- ── 8. Ehdotuksen vienti päivään (ihminen tai, myöhemmin, rajattu automaattivalinta) ────────────────────────────────
-- Atominen: tarkistaa tilan, lukituksen, korvausten eston ja päivän tilan samassa transaktiossa. Ei koskaan julkaise:
-- viety kysymys palaa tilaan 'luonnos', ja päivä pitää hyväksyä adminissa kuten ennenkin.
create or replace function public.kt_vie_ehdotus(ehdotus uuid, vieja text)
returns void language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  e kahvitauko_ehdotukset%rowtype;
  d paivan_visa_paivat%rowtype;
  k paivan_visa_kysymykset%rowtype;
  s jsonb;
begin
  select * into e from kahvitauko_ehdotukset where id = ehdotus for update;
  if not found then raise exception 'Ehdotusta ei löydy'; end if;
  if e.tila not in ('ehdotus', 'valittu') then raise exception 'Ehdotus on jo käsitelty (%)', e.tila; end if;
  select * into d from paivan_visa_paivat where pvm = e.pvm for update;
  if not found then raise exception 'Päivää % ei ole', e.pvm; end if;
  if d.tila = 'julkaistu' then raise exception 'Päivä % on jo hyväksytty: painos ei muutu', e.pvm; end if;
  if d.korvaukset_estetty then raise exception 'Päivän % korvaukset on estetty', e.pvm; end if;
  select * into k from paivan_visa_kysymykset where pvm = e.pvm and nro = e.nro for update;
  if found and k.lukittu then raise exception 'Kohta % on lukittu', e.nro; end if;
  s := e.sisalto;
  update paivan_visa_kysymykset set
    juonto = s->>'juonto', kysymys = s->>'kysymys',
    vaihtoehdot = array(select jsonb_array_elements_text(s->'vaihtoehdot')),
    oikea = (s->>'oikea')::smallint, selitys = s->>'selitys', aihe = s->>'aihe',
    lahde_nimi = s->>'lahde_nimi', lahde_url = s->>'lahde_url',
    jatko = case when jsonb_typeof(s->'jatko') = 'object' then s->'jatko' end,
    kuva = s->>'kuva', kuva_alt = s->>'kuva_alt', kuva_oikeus = s->>'kuva_oikeus',
    teksti = null, quiz_id = null, question_id = null,
    lahde_tyyppi = 'breaking', tekija = 'kahvitauko-ajo', tila = 'luonnos'
  where pvm = e.pvm and nro = e.nro;
  if e.kansi_muutos is not null then
    update paivan_visa_paivat set kansi = coalesce(kansi, '{}'::jsonb) || e.kansi_muutos where pvm = e.pvm;
  end if;
  update kahvitauko_ehdotukset set tila = 'viety', viety_at = now(), vieja = kt_vie_ehdotus.vieja where id = e.id;
  update kahvitauko_ehdotukset set tila = 'vanhentunut' where pvm = e.pvm and nro = e.nro and id <> e.id and tila in ('ehdotus', 'valittu');
end $$;
revoke all on function public.kt_vie_ehdotus(uuid, text) from public;
grant execute on function public.kt_vie_ehdotus(uuid, text) to service_role;

commit;
