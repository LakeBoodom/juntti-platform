-- KAHVITAUKO-TESTIYMPÄRISTÖ: toimituksen datafixturet (vain paikallinen testikanta kt_testi, EI tuotantoon).
-- Ei skeemamuutoksia. Ajo: psql -h /tmp -p 54322 -U postgres -d kt_testi -f 30_toimituksen_fixturet.sql
--
-- Adminin Kahvitauko-näkymän valmiuslistaa varten pilotin päivät 24.–31.12. kopioidaan tuotannon luonnoksesta 20.12.
-- (03_lataa_luonnokset.sql). Tilat vaihtelevat, jotta jokainen näkymän tila näkyy:
--   24.12. hyväksytty (7/7 tarkistettu, painos syntyy triggerissä)
--   25.12. 7/7 tarkistettu, ei hyväksytty, kannessa kohdistus (erähyväksyntä onnistuu)
--   26.12. korvausten esto, 3/7 tarkistettu (erähyväksyntä: kanta hylkää)
--   27.12. kysymys 1 lukittu
--   28.–31.12. luonnoksia
--   1.–6.1. puuttuvat (valmisteltava)
-- Tuotannossa olemassa olevia luonnoksia EI merkitä tarkistetuiksi automaattisesti: nämä tilat ovat vain testidataa.
-- Ajot ja ehdotukset syntyvät ajoskriptillä (packages/kahvitauko/toimitus/aja.ts) tallennetulla aineistolla; tähän
-- lisätään vain yksi simuloitu maksullinen ajo kulunäkymää varten ja testihälytykset (merkitty "testifixture").
begin;

delete from public.kahvitauko_ehdotukset where pvm between '2026-12-24' and '2027-01-06';
delete from public.kahvitauko_ajot where pvm between '2026-12-24' and '2027-01-06';
delete from public.kahvitauko_tapahtumat where viesti like 'Testifixture:%';
-- Hyväksytyn päivän rivejä ei voi poistaa (2.0:n trigger): perutaan hyväksyntä ensin.
update public.paivan_visa_paivat set tila = 'luonnos' where pvm between '2026-12-24' and '2027-01-06' and tila = 'julkaistu';
update public.paivan_visa_kysymykset set lukittu = false where pvm between '2026-12-24' and '2027-01-06' and lukittu;
delete from public.paivan_visa_kysymykset where pvm between '2026-12-24' and '2027-01-06';
delete from public.paivan_visa_paivat where pvm between '2026-12-24' and '2027-01-06';

insert into public.paivan_visa_paivat (pvm, tila, juhla, kansi, loppi)
select d::date, 'luonnos', p.juhla, p.kansi, p.loppi
from public.paivan_visa_paivat p, generate_series('2026-12-24'::date, '2026-12-31'::date, interval '1 day') d
where p.pvm = '2026-12-20';

insert into public.paivan_visa_kysymykset (pvm, nro, paikka, lahde_tyyppi, quiz_id, question_id, lahde_url, aihe, juonto, kysymys,
  vaihtoehdot, oikea, selitys, lahde_nimi, jatko, kuva, kuva_alt, kuva_oikeus, teksti, peli, tila, tekija)
select d::date, k.nro, k.paikka, k.lahde_tyyppi, k.quiz_id, k.question_id, k.lahde_url, k.aihe, k.juonto, k.kysymys,
  k.vaihtoehdot, k.oikea, k.selitys, k.lahde_nimi, k.jatko, k.kuva, k.kuva_alt, k.kuva_oikeus, k.teksti, k.peli, 'luonnos', 'testifixture'
from public.paivan_visa_kysymykset k, generate_series('2026-12-24'::date, '2026-12-31'::date, interval '1 day') d
where k.pvm = '2026-12-20';

-- 24.12. ja 25.12.: kaikki tarkistettu; 26.12.: kolme tarkistettu
update public.paivan_visa_kysymykset set tila = 'tarkistettu' where pvm in ('2026-12-24', '2026-12-25');
update public.paivan_visa_kysymykset set tila = 'tarkistettu' where pvm = '2026-12-26' and nro <= 3;
-- 25.12.: kannen kohdistus (pääjuttu Mbappé → 4, nauha alppihiihto → 1, laatat Carola → 3 ja klassikko → 5)
update public.paivan_visa_paivat set kansi = kansi || '{"kohdistus": {"versio": 1, "paajuttu": 4, "nauha": 1, "laatat": [3, 5]}}'::jsonb
  where pvm = '2026-12-25';
-- 24.12. hyväksytty (painostunniste syntyy kt_paivat_painos-triggerissä)
update public.paivan_visa_paivat set tila = 'julkaistu', hyvaksyja = 'testifixture' where pvm = '2026-12-24';
-- 26.12. korvausten esto, 27.12. kysymys 1 lukittu
update public.paivan_visa_paivat set korvaukset_estetty = true where pvm = '2026-12-26';
update public.paivan_visa_kysymykset set lukittu = true where pvm = '2026-12-27' and nro = 1;

-- Simuloitu maksullinen ajo kulunäkymää varten (ei oikea kutsu: tiedot.fixture = true). Hinta = hinta(ARVIO_AJO).
insert into public.kahvitauko_ajot (pvm, tyyppi, tila, alkoi, paattyi, kesto_ms, malli, kutsuja, syote_tokenit, tuotos_tokenit,
  hakuja, hinta_usd, hintatieto_pvm, aineisto, virhe, tiedot)
values ('2026-12-24', 'uutisajo', 'ohitettu', '2026-12-18 03:01:00+00', '2026-12-18 03:01:01+00', 900, null, 0, 0, 0, 0, 0, null,
  'tallennettu', 'Päivä on jo hyväksytty: myöhäinen ajo tai uusinta ei muuta painosta', '{"fixture": true}');

-- Testihälytykset (kuittaamattomat). Tavallinen hylkäys ei ole hälytys: se jää ehdotuksen hylkäyssyyksi.
insert into public.kahvitauko_tapahtumat (pvm, tyyppi, viesti) values
  ('2026-12-18', 'julkaisuvirhe', 'Testifixture: päivän 18.12. painos ei ilmestynyt klo 06.15; näytettiin 17.12. omalla päivämäärällään'),
  ('2026-12-18', 'kriittinen', 'Testifixture: julkaistun kysymyksen 3 oikea vastaus ilmoitettu virheelliseksi');

commit;
