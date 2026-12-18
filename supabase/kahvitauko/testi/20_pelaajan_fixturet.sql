-- KAHVITAUKO-TESTIYMPÄRISTÖ: pelaajan näkymän datafixturet (vain paikallinen testikanta, EI tuotantoon, ei skeemamuutoksia).
-- Kopioi kolmen tuotannon luonnospäivän (6.12., 19.12., 20.12.) sisällön testipäiville, lisää kannen kohdistuksen,
-- yhden kuvallisen painoksen repon omilla kuvilla ja kytkee pilotin näkyvyyden päälle.
-- Ajo (00–03 ja pilotin migraation jälkeen): psql -h /tmp -p 54322 -U postgres -d kt_testi -f 20_pelaajan_fixturet.sql
--
--   tänään 18.12.  julkaistu  20.12.-sisältö, KUVALLINEN kansi (Mbappé + Carola), kohdistus, Järjestä
--   17.12.         julkaistu  sama 20.12.-sisältö ILMAN kuvia (sama päivä kuvan kanssa ja ilman), kohdistus
--   16.12.         julkaistu  19.12.-sisältö, kohdistus, Kumpi?
--   15.12.         julkaistu  6.12.-sisältö, malli "yksi" (Myös tänään), EI kohdistusta (vanha kansi → aloitusnappi)
--   14.12.         julkaistu  6.12.-sisältö, malli "kaksi", kohdistus (pääjuttu + 1 laatta)
--   13.12.         luonnos    19.12.-sisältö (mennyt luonnos: ei saa näkyä julkisesti)
--   22.12.         julkaistu  19.12.-sisältö (tuleva hyväksytty: ei saa näkyä ennen omaa päiväänsä)
-- Päivät ovat suhteessa kiinteään testipäivään 18.12.2026 (testit ajettiin 18.12.).
begin;

create or replace function pg_temp.kt_kopioi(lahde date, kohde date, uusi_kansi jsonb, julkaise boolean) returns void language plpgsql as $$
begin
  delete from public.paivan_visa_paivat where pvm = kohde;
  insert into public.paivan_visa_paivat (pvm, tila, juhla, kansi, loppi)
    select kohde, 'luonnos', null, uusi_kansi, d.loppi from public.paivan_visa_paivat d where d.pvm = lahde;
  insert into public.paivan_visa_kysymykset (pvm, nro, juonto, teksti, kuva, kuva_alt, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi,
      jatko, tekija, paikka, lahde_tyyppi, lahde_url, aihe, kuva_oikeus, peli, tila, quiz_id, question_id)
    select kohde, nro, juonto, teksti, kuva, kuva_alt, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi,
      jatko, tekija, paikka, lahde_tyyppi, lahde_url, aihe, kuva_oikeus, peli, 'tarkistettu', quiz_id, question_id
    from public.paivan_visa_kysymykset where pvm = lahde;
  if julkaise then
    update public.paivan_visa_paivat set tila = 'julkaistu', hyvaksyja = 'testi' where pvm = kohde;
  end if;
end $$;

-- 18.12. kuvallinen (20.12.-sisältö). Kuvat: repon omat kopiot; krediitit lib/henkilokuvalahteet.ts (kuva_oikeus).
select pg_temp.kt_kopioi('2026-12-20', '2026-12-18', (
  select jsonb_set(jsonb_set(jsonb_set(kansi,
    '{paajuttu}', kansi->'paajuttu' || jsonb_build_object(
      'kuva', '/20/henkilot/k/kylian-mbappe-france-v-senegal-16-june-2026-391--eb9699.webp',
      'kuva_alt', 'Kylian Mbappé Ranskan maajoukkueen paidassa',
      'kuva_oikeus', 'Bryan Berlin / Wikimedia Commons, CC BY-SA 4.0 (pienennetty)')),
    '{laatat,0}', (kansi->'laatat'->0) || jsonb_build_object(
      'kuva', '/20/henkilot/k/carola-haggkvist-in-june-2015-3-b5f207.webp',
      'kuva_alt', 'Carola Häggkvist kesäkuussa 2015',
      'kuva_oikeus', 'Frankie Fouganthin / Wikimedia Commons, CC BY-SA 4.0 (pienennetty)')),
    '{kohdistus}', '{"versio": 1, "paajuttu": 4, "nauha": 1, "laatat": [3, 5]}')
  from public.paivan_visa_paivat where pvm = '2026-12-20'), true);

-- 17.12. sama sisältö ilman kuvia.
select pg_temp.kt_kopioi('2026-12-20', '2026-12-17', (
  select jsonb_set(kansi, '{kohdistus}', '{"versio": 1, "paajuttu": 4, "nauha": 1, "laatat": [3, 5]}')
  from public.paivan_visa_paivat where pvm = '2026-12-20'), true);

-- 16.12. 19.12.-sisältö (Kumpi?).
select pg_temp.kt_kopioi('2026-12-19', '2026-12-16', (
  select jsonb_set(kansi, '{kohdistus}', '{"versio": 1, "paajuttu": 3, "nauha": 1, "laatat": [4, 5]}')
  from public.paivan_visa_paivat where pvm = '2026-12-19'), true);

-- 15.12. malli "yksi", ei kohdistusta.
select pg_temp.kt_kopioi('2026-12-06', '2026-12-15', (
  select jsonb_set(kansi, '{malli}', '"yksi"') from public.paivan_visa_paivat where pvm = '2026-12-06'), true);

-- 14.12. malli "kaksi", kohdistus (pääjuttu 1, ensimmäinen laatta 5; kannessa yksi laatta).
select pg_temp.kt_kopioi('2026-12-06', '2026-12-14', (
  select jsonb_set(jsonb_set(jsonb_set(kansi, '{malli}', '"kaksi"'), '{laatat}', jsonb_build_array(kansi->'laatat'->0)),
    '{kohdistus}', '{"versio": 1, "paajuttu": 1, "laatat": [5]}')
  from public.paivan_visa_paivat where pvm = '2026-12-06'), true);

-- 13.12. mennyt luonnos ja 22.12. tuleva hyväksytty.
select pg_temp.kt_kopioi('2026-12-19', '2026-12-13', (select kansi from public.paivan_visa_paivat where pvm = '2026-12-19'), false);
select pg_temp.kt_kopioi('2026-12-19', '2026-12-22', (
  select jsonb_set(kansi, '{kohdistus}', '{"versio": 1, "paajuttu": 3, "nauha": 1, "laatat": [4, 5]}')
  from public.paivan_visa_paivat where pvm = '2026-12-19'), true);

-- Pilotin näkyvyys päälle (testikanta).
update public.kahvitauko_kytkimet set paalla = true, muutettu_at = now(), muuttaja = 'testi' where avain = 'nakyvyys';

commit;
