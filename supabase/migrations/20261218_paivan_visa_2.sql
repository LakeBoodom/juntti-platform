-- PÄIVÄN VISA 2.0 (toteutusbrief 9.12.2026, vaihe 1: admin ja data). Korvaa Tänään-lehden (7+1) mallin.
--
-- Tänään-taulut nimetään uudelleen ja muutetaan paikkamalliin (Heikin päätös 9.12.: laajennetaan olemassa olevaa):
--   tanaan_lehdet  → paivan_visa_paivat      (yksi rivi per päivä: tila, kansi, lööppi)
--   tanaan_jutut   → paivan_visa_kysymykset  (tasan 7 paikkaa per päivä, nro 1–7; 7 = pelimuoto)
-- Kysymykset pysyvät omina riveinään (ei yhtä jsonb-kenttää), jotta paikan voi täyttää ja vaihtaa erikseen ja
-- kysymyskohtaiset vastaukset voidaan liittää paikkaan (pvm, nro, versio).
--
-- Tilat: kysymys tyhja → luonnos → tarkistettu; päivä luonnos → julkaistu. Cowork tallentaa aina luonnoksina eikä
-- koskaan aseta päivää julkaistuksi; Heikki hyväksyy päivän adminissa ("Hyväksy päivä" → julkaistu). Julkaistu päivä
-- näkyy pelaajille vasta omana päivänään (RLS, Suomen aika).
--
-- Merkkirajat tarkistetaan aina tallennettaessa: ylitys on virhe, ei katkaisua.
--
-- Lisäksi kysymyskohtaiset vastaukset:
--   paivan_visa_vastaukset — Päivän visan pelaajien vastaukset paikoittain (oikein-% vaikeustason ohjaukseen)
--   kysymys_vastaukset     — tavallisten visojen vastaukset kysymyksittäin (helpoimman kysymyksen poiminta)

-- ── Vanhat Tänään-funktiot ja -triggerit pois ─────────────────────────────────────────────────────────────────

drop trigger if exists tanaan_jutut_tarkista on public.tanaan_jutut;
drop trigger if exists tanaan_lehdet_tarkista on public.tanaan_lehdet;
drop function if exists public.tanaan_jutut_tarkista();
drop function if exists public.tanaan_lehdet_tarkista();
drop function if exists public.tanaan_jutun_virheet(public.tanaan_jutut, boolean);
drop function if exists public.tanaan_pahkinan_virheet(jsonb);
drop function if exists public.tanaan_kannen_virheet(jsonb);

-- Vanhan mallin siemenet (Claude 24.–26.11., esikatselua varten) eivät sovi paikkamalliin. Uudet siemenet lopussa.
delete from public.tanaan_jutut;
delete from public.tanaan_lehdet;

drop policy if exists tanaan_lehdet_julkinen on public.tanaan_lehdet;
drop policy if exists tanaan_jutut_julkinen on public.tanaan_jutut;

-- ── Taulut ────────────────────────────────────────────────────────────────────────────────────────────────────

alter table public.tanaan_lehdet rename to paivan_visa_paivat;
alter table public.tanaan_jutut rename to paivan_visa_kysymykset;
alter table public.paivan_visa_paivat rename constraint tanaan_lehdet_pkey to paivan_visa_paivat_pkey;
alter table public.paivan_visa_kysymykset rename constraint tanaan_jutut_pkey to paivan_visa_kysymykset_pkey;
alter table public.paivan_visa_kysymykset rename constraint tanaan_jutut_pvm_fkey to paivan_visa_kysymykset_pvm_fkey;

-- Päivä
alter table public.paivan_visa_paivat drop constraint if exists tanaan_lehdet_tila_check;
alter table public.paivan_visa_paivat drop column if exists pahkina;
alter table public.paivan_visa_paivat add constraint paivan_visa_paivat_tila_check check (tila in ('luonnos', 'julkaistu'));
alter table public.paivan_visa_paivat add column if not exists hyvaksyja text;

-- Kysymys
alter table public.paivan_visa_kysymykset drop constraint if exists tanaan_jutut_sivu_check;
alter table public.paivan_visa_kysymykset drop constraint if exists tanaan_jutut_oikea_check;
alter table public.paivan_visa_kysymykset rename column sivu to nro;
alter table public.paivan_visa_kysymykset rename column juttu to juonto;
alter table public.paivan_visa_kysymykset rename column lahde to lahde_nimi;
alter table public.paivan_visa_kysymykset drop column if exists osasto;
alter table public.paivan_visa_kysymykset drop column if exists valmis;
alter table public.paivan_visa_kysymykset
  add column paikka text not null check (paikka in ('ajankohtaista', 'paivan_visa', 'synttarit', 'tana_paivana', 'pelimuoto')),
  add column lahde_tyyppi text check (lahde_tyyppi in ('viikkoajo', 'kuukausiajo', 'kalenteri', 'synttarit', 'wikipedia', 'breaking', 'kasin')),
  add column quiz_id uuid references public.quizzes (id) on delete set null,
  add column question_id uuid references public.questions (id) on delete set null,
  add column lahde_url text,
  add column aihe text,
  add column kuva_oikeus text,
  add column peli jsonb,
  add column tila text not null default 'luonnos' check (tila in ('tyhja', 'luonnos', 'tarkistettu')),
  add column versio integer not null default 1;
alter table public.paivan_visa_kysymykset add constraint paivan_visa_kysymykset_nro_check check (nro between 1 and 7);
alter table public.paivan_visa_kysymykset add constraint paivan_visa_kysymykset_oikea_check check (oikea between 0 and 3);

create index if not exists paivan_visa_kysymykset_question_idx on public.paivan_visa_kysymykset (question_id) where question_id is not null;
create index if not exists paivan_visa_kysymykset_quiz_idx on public.paivan_visa_kysymykset (quiz_id) where quiz_id is not null;

comment on table public.paivan_visa_paivat is 'Päivän visa 2.0: yksi rivi per päivä (tila, kansi, lööppi). Tila luonnos → julkaistu vain adminin Hyväksy päivä -napilla (Cowork ei julkaise). Julkinen luku: julkaistu ja pvm <= Suomen tänään.';
comment on table public.paivan_visa_kysymykset is 'Päivän visa 2.0: seitsemän paikkaa per päivä (nro 1–7, 7 = pelimuoto). Paikka: ajankohtaista | paivan_visa | synttarit | tana_paivana | pelimuoto. Tila tyhja | luonnos | tarkistettu. Merkkirajat: juonto 80, kysymys 140 (Järjestän sääntö 80), vaihtoehto 60, selitys 400, aihe 60, lähde 40, jatko 40, ingressi 140, kappale 220.';
comment on column public.paivan_visa_kysymykset.paikka is 'ajankohtaista | paivan_visa (kysymys kalenterin visasta, question_id pakollinen; piilotetaan jatkovisasta sinä päivänä) | synttarit | tana_paivana | pelimuoto (vain nro 7)';
comment on column public.paivan_visa_kysymykset.aihe is 'Kysymyksen henkilö tai aihe lyhyesti (esim. "Judi Dench", "Riihimäki"). Admin varoittaa, jos sama aihe toistuu edellisen 7 päivän aikana.';
comment on column public.paivan_visa_kysymykset.peli is 'Vain paikka pelimuoto. Kumpi?: {"muoto":"kumpi","a":{"teksti","arvo"},"b":{"teksti","arvo"},"oikea":0|1}. Järjestä: {"muoto":"jarjesta","kohteet":[{"teksti","arvo","sija"} ×4]} (sijat 1–4, kohteet sekoitettuina). Kysymys-sarake = Kumpi?-kysymys tai Järjestän sääntö.';
comment on column public.paivan_visa_kysymykset.jatko is '{"teksti": "≤40", "quiz_id": uuid} tai {"teksti", "url": "/sivuston-oma-polku"}. Jatkokortti näytetään vain, jos visa on olemassa.';
comment on column public.paivan_visa_kysymykset.versio is 'Kasvaa automaattisesti, kun kysymys, vaihtoehdot, oikea tai peli muuttuu (esim. yllätysuutinen). Vastaukset kirjataan versiolla, jotta tilastot eivät sekoitu.';
comment on column public.paivan_visa_kysymykset.kuva_oikeus is 'Kuvan lisenssi ja tekijä, esim. "CC BY-SA 4.0 · Tekijä". Admin varoittaa, jos kuva on ilman tätä.';

-- ── Tarkistukset ──────────────────────────────────────────────────────────────────────────────────────────────

create or replace function public.pv_pituus(arvo text, kentta text, maks int, pakollinen boolean default false)
returns text[] language sql immutable set search_path = public, pg_temp as $$
  select case
    when arvo is null or btrim(arvo) = '' then case when pakollinen then array[kentta || ' puuttuu'] else '{}'::text[] end
    when char_length(arvo) > maks then array[format('%s on %s merkkiä (enintään %s)', kentta, char_length(arvo), maks)]
    else '{}'::text[]
  end;
$$;

create or replace function public.pv_pisin_sana(t text)
returns int language sql immutable set search_path = public, pg_temp as $$
  select coalesce(max(char_length(w)), 0) from regexp_split_to_table(coalesce(t, ''), '[\s\-–—.,:;!?"”“()/]+') w;  -- välimerkit eivät ole osa sanaa
$$;

drop function if exists public.tanaan_pituus(text, text, int, boolean);
drop function if exists public.tanaan_pisin_sana(text);

/** Pelimuodon (paikka 7) data. */
create or replace function public.pv_pelin_virheet(n jsonb, kysymys text, p text, taysi boolean)
returns text[] language plpgsql stable set search_path = public, pg_temp as $$
declare
  v text[] := '{}';
  m text := n->>'muoto';
  e jsonb;
  i int := 0;
begin
  if n is null then
    return case when taysi then array[p || 'pelimuodon tiedot puuttuvat'] else '{}'::text[] end;
  end if;
  if jsonb_typeof(n) <> 'object' then return array[p || 'peli ei ole objekti']; end if;
  if m = 'kumpi' then
    v := v || pv_pituus(kysymys, p || 'kysymys', 140, taysi)
           || pv_pituus(n->'a'->>'teksti', p || 'a', 30, taysi)
           || pv_pituus(n->'a'->>'arvo', p || 'a:n arvo', 20, taysi)
           || pv_pituus(n->'b'->>'teksti', p || 'b', 30, taysi)
           || pv_pituus(n->'b'->>'arvo', p || 'b:n arvo', 20, taysi);
    if taysi and coalesce(n->>'oikea', '') not in ('0', '1') then v := v || (p || 'oikea on 0 (a) tai 1 (b)'); end if;
  elsif m = 'jarjesta' then
    v := v || pv_pituus(kysymys, p || 'sääntö', 80, taysi);
    if jsonb_typeof(n->'kohteet') <> 'array' or jsonb_array_length(n->'kohteet') <> 4 then
      return v || (p || 'kohteita pitää olla tasan 4');
    end if;
    for e in select jsonb_array_elements(n->'kohteet') loop
      i := i + 1;
      v := v || pv_pituus(e->>'teksti', p || format('kohde %s', i), 30, true)
             || pv_pituus(e->>'arvo', p || format('kohteen %s arvo', i), 20, true);
    end loop;
    if (select array_agg(x order by x) from (select (k->>'sija')::int x from jsonb_array_elements(n->'kohteet') k) s)
       is distinct from array[1, 2, 3, 4] then
      v := v || (p || 'sijat pitää olla 1, 2, 3 ja 4');
    elsif (select bool_and((k->>'sija')::int = o) from jsonb_array_elements(n->'kohteet') with ordinality t(k, o)) then
      v := v || (p || 'kohteet ovat valmiiksi oikeassa järjestyksessä (sekoita ne)');
    end if;
  else
    v := v || (p || 'pelimuoto on kumpi tai jarjesta');
  end if;
  return v;
end;
$$;

create or replace function public.pv_kysymyksen_virheet(k public.paivan_visa_kysymykset, taysi boolean)
returns text[] language plpgsql stable set search_path = public, pg_temp as $$
declare
  v text[] := '{}';
  t text;
  i int;
  p text := format('Kysymys %s: ', k.nro);
begin
  v := v || pv_pituus(k.juonto, p || 'juonto', 80, taysi)
         || pv_pituus(k.selitys, p || 'selitys', 400, taysi and k.paikka <> 'pelimuoto')
         || pv_pituus(k.aihe, p || 'aihe', 60)
         || pv_pituus(k.lahde_nimi, p || 'lähde', 40)
         || pv_pituus(k.kuva_alt, p || 'kuvan alt', 120)
         || pv_pituus(k.kuva_oikeus, p || 'kuvan oikeudet', 160);
  if k.juonto is not null and pv_pisin_sana(k.juonto) > 22 then
    v := v || format('%sjuonnon pisin sana on %s merkkiä (enintään 22)', p, pv_pisin_sana(k.juonto));
  end if;
  if k.paikka = 'pelimuoto' then
    if k.nro <> 7 then v := v || (p || 'pelimuoto on aina kysymys 7'); end if;
    if k.vaihtoehdot is not null or k.oikea is not null then v := v || (p || 'pelimuodolla ei ole vaihtoehtoja (tiedot peli-kentässä)'); end if;
    if k.peli is null then v := v || pv_pituus(k.kysymys, p || 'kysymys', 140); end if;
    v := v || pv_pelin_virheet(k.peli, k.kysymys, p, taysi);
  else
    if k.peli is not null then v := v || (p || 'peli-kenttä kuuluu vain pelimuodolle'); end if;
    v := v || pv_pituus(k.kysymys, p || 'kysymys', 140, taysi);
    if k.vaihtoehdot is not null then
      if coalesce(array_length(k.vaihtoehdot, 1), 0) <> 4 then
        v := v || (p || 'vaihtoehtoja pitää olla tasan 4');
      else
        for i in 1..4 loop
          v := v || pv_pituus(k.vaihtoehdot[i], p || format('vaihtoehto %s', i), 60, true);
        end loop;
        if (select count(distinct lower(btrim(x))) from unnest(k.vaihtoehdot) x) <> 4 then
          v := v || (p || 'vaihtoehdoissa on sama teksti kahdesti');
        end if;
      end if;
    elsif taysi then
      v := v || (p || 'vaihtoehdot puuttuvat');
    end if;
    if taysi and k.oikea is null then v := v || (p || 'oikea vastaus puuttuu'); end if;
    if taysi and k.paikka = 'paivan_visa' and k.question_id is null then
      v := v || (p || 'Päivän visa -paikalta puuttuu question_id (kysymys piilotetaan jatkovisasta)');
    end if;
  end if;
  if k.kuva is not null and k.kuva_alt is null then v := v || (p || 'kuvalta puuttuu alt-teksti'); end if;
  if k.lahde_url is not null and k.lahde_url !~ '^https?://' then v := v || (p || 'lähteen url alkaa http'); end if;
  if k.teksti is not null then
    if jsonb_typeof(k.teksti) <> 'object' then
      v := v || (p || 'teksti ei ole objekti');
    else
      v := v || pv_pituus(k.teksti->>'ingressi', p || 'ingressi', 140, true);
      if jsonb_typeof(k.teksti->'kappaleet') <> 'array' or jsonb_array_length(k.teksti->'kappaleet') not between 2 and 3 then
        v := v || (p || 'kappaleita pitää olla 2–3');
      else
        i := 0;
        for t in select jsonb_array_elements_text(k.teksti->'kappaleet') loop
          i := i + 1;
          v := v || pv_pituus(t, p || format('kappale %s', i), 220, true);
        end loop;
      end if;
      if k.teksti ? 'kuva_muoto' and k.teksti->>'kuva_muoto' not in ('vaaka', 'pysty') then
        v := v || (p || 'kuva_muoto on vaaka tai pysty');
      end if;
      if coalesce(k.teksti->>'kuva', '') <> '' then
        if k.teksti->>'kuva' !~ '^/[^/]' then v := v || (p || 'tekstin kuva on sivuston oma tiedosto (alkaa /-merkillä)'); end if;
        v := v || pv_pituus(k.teksti->>'kuva_alt', p || 'tekstin kuvan alt', 120, true);
      end if;
    end if;
  end if;
  if k.jatko is not null then
    v := v || pv_pituus(k.jatko->>'teksti', p || 'jatkokortin teksti', 40, true);
    if k.jatko ? 'quiz_id' and k.jatko->>'quiz_id' is not null then
      if k.jatko->>'quiz_id' !~ '^[0-9a-f-]{36}$' or not exists (select 1 from quizzes q where q.id = (k.jatko->>'quiz_id')::uuid) then
        v := v || (p || 'jatkokortin visaa ei löydy');
      end if;
    elsif coalesce(k.jatko->>'url', '') !~ '^/[^/]' then
      v := v || (p || 'jatkokortilla pitää olla quiz_id tai url, joka alkaa /-merkillä');
    end if;
  end if;
  return v;
end;
$$;

create or replace function public.pv_kannen_virheet(k jsonb)
returns text[] language plpgsql stable set search_path = public, pg_temp as $$
declare
  v text[] := '{}';
  e jsonb;
  t text;
  i int := 0;
begin
  if k is null then return array['Kansi puuttuu']; end if;
  if coalesce(k->>'malli', '') not in ('taysi', 'kaksi', 'yksi') then v := v || 'Kansi: malli on taysi, kaksi tai yksi'::text; end if;
  v := v || pv_pituus(k->'paajuttu'->>'karki', 'Kansi: kärkirivi', 48, true)
         || pv_pituus(k->'paajuttu'->>'tarra', 'Kansi: tarra', 24);
  if pv_pisin_sana(k->'paajuttu'->>'tarra') > 14 then
    v := v || 'Kansi: tarran pisin sana on yli 14 merkkiä (ei mahdu tarraan)'::text;
  end if;
  if jsonb_typeof(k->'paajuttu'->'rivit') <> 'array' or jsonb_array_length(k->'paajuttu'->'rivit') not between 2 and 3 then
    v := v || 'Kansi: pääotsikossa pitää olla 2–3 riviä'::text;
  else
    for t in select jsonb_array_elements_text(k->'paajuttu'->'rivit') loop
      i := i + 1;
      v := v || pv_pituus(t, format('Kansi: pääotsikon rivi %s', i), 12, true);
    end loop;
  end if;
  if k->'paajuttu'->>'kuva' is not null and coalesce(k->'paajuttu'->>'kuva_alt', '') = '' then
    v := v || 'Kansi: pääkuvalta puuttuu alt-teksti'::text;
  end if;
  if jsonb_typeof(k->'nauha') = 'object' then
    v := v || pv_pituus(k->'nauha'->>'a', 'Kansi: nauhan lihava osa', 32, true)
           || pv_pituus(k->'nauha'->>'b', 'Kansi: nauhan jatko', 48, true);
  end if;
  if jsonb_typeof(k->'laatat') = 'array' then
    if jsonb_array_length(k->'laatat') > 2 then v := v || 'Kansi: laattoja enintään 2'::text; end if;
    i := 0;
    for e in select jsonb_array_elements(k->'laatat') loop
      i := i + 1;
      v := v || pv_pituus(e->>'otsikko', format('Kansi: laatan %s otsikko', i), 28, true)
             || pv_pituus(e->>'alarivi', format('Kansi: laatan %s alarivi', i), 56, true)
             || pv_pituus(e->>'koukku', format('Kansi: laatan %s koukku', i), 20);
      if pv_pisin_sana(e->>'koukku') > 11 then v := v || format('Kansi: laatan %s koukun pisin sana on yli 11 merkkiä', i); end if;
      if pv_pisin_sana(e->>'otsikko') > 12 then v := v || format('Kansi: laatan %s otsikon pisin sana on yli 12 merkkiä (ei mahdu laattaan)', i); end if;
      if e->>'kuva' is not null and coalesce(e->>'kuva_alt', '') = '' then v := v || format('Kansi: laatan %s kuvalta puuttuu alt-teksti', i); end if;
    end loop;
  end if;
  if jsonb_typeof(k->'myos') = 'array' then
    if jsonb_array_length(k->'myos') not between 3 and 5 then v := v || 'Kansi: Myös tänään -rivejä 3–5'::text; end if;
    i := 0;
    for t in select jsonb_array_elements_text(k->'myos') loop
      i := i + 1;
      v := v || pv_pituus(t, format('Kansi: Myös tänään -rivi %s', i), 32, true);
    end loop;
  end if;
  return v;
end;
$$;

/** Koko päivän julkaisukelpoisuus (admin näyttää tämän; julkaisu-trigger käyttää samaa). Tyhjä = kunnossa. */
create or replace function public.pv_paivan_virheet(p_pvm date)
returns text[] language plpgsql stable set search_path = public, pg_temp as $$
declare
  v text[] := '{}';
  d public.paivan_visa_paivat;
  k public.paivan_visa_kysymykset;
  n int := 0;
  t text;
  i int := 0;
begin
  select * into d from paivan_visa_paivat where pvm = p_pvm;
  if not found then return array['Päivää ei ole']; end if;
  v := v || pv_kannen_virheet(d.kansi) || pv_pituus(d.juhla, 'Juhla', 40);
  if coalesce(array_length(d.loppi, 1), 0) not in (0, 4, 5, 6) then v := v || 'Lööpissä 4–6 riviä (tai ei lainkaan)'::text; end if;
  foreach t in array coalesce(d.loppi, '{}') loop
    i := i + 1;
    v := v || pv_pituus(t, format('Lööpin rivi %s', i), 48, true);
  end loop;
  for k in select * from paivan_visa_kysymykset where pvm = p_pvm order by nro loop
    n := n + 1;
    if k.tila <> 'tarkistettu' then v := v || format('Kysymys %s ei ole tarkistettu', k.nro); end if;
    if k.nro = 7 and k.paikka <> 'pelimuoto' then v := v || 'Kysymys 7 on pelimuoto (Kumpi? tai Järjestä)'::text; end if;
    v := v || pv_kysymyksen_virheet(k, true);
  end loop;
  if n <> 7 then v := v || format('Kysymyksiä on %s, pitää olla 7', n); end if;
  return v;
end;
$$;

-- ── Triggerit ─────────────────────────────────────────────────────────────────────────────────────────────────

create or replace function public.pv_kysymykset_tarkista()
returns trigger language plpgsql set search_path = public, pg_temp as $$
declare
  julkaistu boolean;
  v text[];
begin
  if tg_op = 'DELETE' then
    select tila = 'julkaistu' into julkaistu from paivan_visa_paivat where pvm = old.pvm;
    if julkaistu then raise exception 'Päivän visa %: hyväksytystä päivästä ei voi poistaa kysymystä', old.pvm; end if;
    return old;
  end if;
  select tila = 'julkaistu' into julkaistu from paivan_visa_paivat where pvm = new.pvm;
  -- Hyväksytty päivä on lukittu: muutos vaatii hyväksynnän perumisen (muuten tarkistettu rivi muuttuisi tarkistamatta).
  if coalesce(julkaistu, false) then
    raise exception 'Päivän visa % kysymys %: päivä on hyväksytty, peru hyväksyntä ennen muutosta', new.pvm, new.nro using errcode = 'check_violation';
  end if;
  v := pv_kysymyksen_virheet(new, new.tila = 'tarkistettu');
  if array_length(v, 1) > 0 then
    raise exception 'Päivän visa % kysymys %: %', new.pvm, new.nro, array_to_string(v, '; ') using errcode = 'check_violation';
  end if;
  if tg_op = 'UPDATE' and (new.kysymys, new.vaihtoehdot, new.oikea, new.peli)
                         is distinct from (old.kysymys, old.vaihtoehdot, old.oikea, old.peli) then
    new.versio := old.versio + 1;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger pv_kysymykset_tarkista before insert or update or delete on public.paivan_visa_kysymykset
  for each row execute function public.pv_kysymykset_tarkista();

create or replace function public.pv_paivat_tarkista()
returns trigger language plpgsql set search_path = public, pg_temp as $$
declare
  v text[] := '{}';
  t text;
  i int := 0;
begin
  -- Merkkirajat aina; julkaisukelpoisuus vasta hyväksyttäessä.
  v := v || pv_pituus(new.juhla, 'Juhla', 40);
  foreach t in array coalesce(new.loppi, '{}') loop
    i := i + 1;
    v := v || pv_pituus(t, format('Lööpin rivi %s', i), 48, true);
  end loop;
  if new.kansi is not null then v := v || pv_kannen_virheet(new.kansi); end if;
  if array_length(v, 1) > 0 then
    raise exception 'Päivän visa %: %', new.pvm, array_to_string(v, '; ') using errcode = 'check_violation';
  end if;
  new.updated_at := now();
  if new.tila = 'julkaistu' and (tg_op = 'INSERT' or old.tila <> 'julkaistu') then new.julkaistu_at := now(); end if;
  if new.tila <> 'julkaistu' then new.julkaistu_at := null; end if;
  return new;
end;
$$;

create trigger pv_paivat_tarkista before insert or update on public.paivan_visa_paivat
  for each row execute function public.pv_paivat_tarkista();

-- Julkaisu tarkistetaan AFTER-triggerissä, jotta pv_paivan_virheet näkee uuden kannen ja lööpin.
create or replace function public.pv_paivat_julkaisu()
returns trigger language plpgsql set search_path = public, pg_temp as $$
declare
  v text[];
begin
  if new.tila = 'julkaistu' then
    v := pv_paivan_virheet(new.pvm);
    if array_length(v, 1) > 0 then
      raise exception 'Päivän visa %: ei voi hyväksyä: %', new.pvm, array_to_string(v, '; ') using errcode = 'check_violation';
    end if;
  end if;
  return null;
end;
$$;

create trigger pv_paivat_julkaisu after insert or update on public.paivan_visa_paivat
  for each row execute function public.pv_paivat_julkaisu();

-- ── Näkyvyys ── (anon ei saa kutsua helsinki_tanaan()-funktiota, joten Suomen päivä lasketaan suoraan)

drop policy if exists paivan_visa_paivat_julkinen on public.paivan_visa_paivat;
create policy paivan_visa_paivat_julkinen on public.paivan_visa_paivat for select to anon, authenticated
  using (tila = 'julkaistu' and pvm <= (now() at time zone 'Europe/Helsinki')::date);

drop policy if exists paivan_visa_kysymykset_julkinen on public.paivan_visa_kysymykset;
create policy paivan_visa_kysymykset_julkinen on public.paivan_visa_kysymykset for select to anon, authenticated
  using (exists (select 1 from public.paivan_visa_paivat d where d.pvm = paivan_visa_kysymykset.pvm and d.tila = 'julkaistu'
                 and d.pvm <= (now() at time zone 'Europe/Helsinki')::date));

revoke all on public.paivan_visa_paivat, public.paivan_visa_kysymykset from anon, authenticated;
grant select on public.paivan_visa_paivat, public.paivan_visa_kysymykset to anon, authenticated;
revoke execute on function public.pv_paivan_virheet(date) from anon, authenticated, public;

-- ── Pelaajien vastaukset: Päivän visa ─────────────────────────────────────────────────────────────────────────
-- Yksi rivi per pelaaja per kysymys. versio = kysymyksen versio vastaushetkellä (yllätysuutinen ei sotke tilastoja).
-- valinta: vaihtoehdon indeksi (0–3), Kumpi?-pelissä 0/1, Järjestä: null (vain oikein/väärin, piste vain täysin oikeasta).

create table if not exists public.paivan_visa_vastaukset (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  pvm date not null,
  nro smallint not null check (nro between 1 and 7),
  versio integer not null default 1,
  valinta smallint check (valinta between 0 and 3),
  oikein boolean not null,
  session_id text not null check (char_length(session_id) between 8 and 64)
);
create unique index if not exists paivan_visa_vastaukset_kerran on public.paivan_visa_vastaukset (pvm, nro, versio, session_id);
alter table public.paivan_visa_vastaukset enable row level security;
revoke all on public.paivan_visa_vastaukset from anon, authenticated;
grant insert on public.paivan_visa_vastaukset to anon, authenticated;
drop policy if exists paivan_visa_vastaukset_insert on public.paivan_visa_vastaukset;
create policy paivan_visa_vastaukset_insert on public.paivan_visa_vastaukset for insert to anon, authenticated
  with check (
    created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute'
    and exists (select 1 from public.paivan_visa_paivat d where d.pvm = paivan_visa_vastaukset.pvm and d.tila = 'julkaistu'
                and d.pvm <= (now() at time zone 'Europe/Helsinki')::date)
  );
comment on table public.paivan_visa_vastaukset is 'Päivän visa 2.0: pelaajan vastaus per kysymys (oikein-% vaikeustason ohjaukseen). Nimetön session_id. Selain saa vain lisätä.';

-- ── Pelaajien vastaukset: tavalliset visat ────────────────────────────────────────────────────────────────────
-- Helpoimman kysymyksen poiminta Päivän visa- ja synttäripaikkaan oikein-%:n mukaan (Heikki 9.12.2026).

create table if not exists public.kysymys_vastaukset (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  question_id uuid not null references public.questions (id) on delete cascade,
  quiz_id uuid,
  oikein boolean not null,
  -- Oljenkorsi käytetty (kaksi väärää poistettu): ei lasketa oikein-%:iin.
  oljenkorsi boolean not null default false,
  session_id text not null check (char_length(session_id) between 8 and 64)
);
create index if not exists kysymys_vastaukset_question_idx on public.kysymys_vastaukset (question_id);
alter table public.kysymys_vastaukset enable row level security;
revoke all on public.kysymys_vastaukset from anon, authenticated;
grant insert on public.kysymys_vastaukset to anon, authenticated;
drop policy if exists kysymys_vastaukset_insert on public.kysymys_vastaukset;
create policy kysymys_vastaukset_insert on public.kysymys_vastaukset for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');
comment on table public.kysymys_vastaukset is 'Tavallisten visojen vastaukset kysymyksittäin (oikein-%). Nimetön session_id. Selain saa vain lisätä. Luetaan näkymästä kysymys_oikein (service role).';

create or replace view public.kysymys_oikein with (security_invoker = on) as
  select question_id,
         count(*) filter (where not oljenkorsi) as vastauksia,
         round(100.0 * count(*) filter (where oikein and not oljenkorsi) / nullif(count(*) filter (where not oljenkorsi), 0)) as oikein_pct
  from public.kysymys_vastaukset
  group by question_id;
revoke all on public.kysymys_oikein from anon, authenticated;

create or replace view public.paivan_visa_oikein with (security_invoker = on) as
  select pvm, nro, versio, count(*) as vastauksia, round(100.0 * count(*) filter (where oikein) / count(*)) as oikein_pct
  from public.paivan_visa_vastaukset
  group by pvm, nro, versio;
revoke all on public.paivan_visa_oikein from anon, authenticated;

-- Pelikerrat (x/7) yhteiseen pelimuoto_pelit-tauluun: pelimuoto 'paivan_visa', avain = päivä.
alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check
  check (pelimuoto = any (array['kuvavisa'::text, 'aanivisa'::text, 'jarjesta'::text, 'jarjesta_oma'::text, 'ikajarjestys'::text,
                                'tanaan'::text, 'aikamatka'::text, 'paivan_visa'::text]));
