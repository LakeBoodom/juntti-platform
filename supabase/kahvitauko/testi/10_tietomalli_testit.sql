-- KAHVITAUKO-TESTIYMPÄRISTÖ: tietomallin hyväksymistestit. Ajetaan yhtenä transaktiona ja perutaan lopuksi.
-- Ajo: psql ... -v ON_ERROR_STOP=1 -f 10_tietomalli_testit.sql   (tulostaa OK-rivit; ensimmäinen virhe keskeyttää)
begin;

set constraints all immediate;
-- Fixturet (20_pelaajan_fixturet.sql) voivat kääntää kytkimiä: testi palauttaa migraation oletustilan transaktion sisällä.
update kahvitauko_kytkimet set paalla = false;
create temp table tulos (nro serial, testi text, ok boolean);
grant all on tulos to anon;
grant usage on sequence tulos_nro_seq to anon;
create or replace function pg_temp.kirjaa(t text, ok boolean) returns void language sql as $$ insert into tulos (testi, ok) values (t, ok) $$;
create or replace function pg_temp.virhe(sql text) returns text language plpgsql as $$
begin execute sql; return null; exception when others then return sqlerrm; end $$;

-- Testipäivät: 19.12. ja 20.12. ovat tuotannon luonnoksia (tuotu 03_lataa_luonnokset.sql).
-- Siirretään 06.12.-kopio "eiliseksi" ja "huomiseksi", jotta näkyvyys voidaan testata riippumatta kellosta.
insert into paivan_visa_paivat (pvm, juhla, kansi, loppi)
  select d, juhla, kansi, loppi from paivan_visa_paivat, (values (helsinki_tanaan() - 400), (helsinki_tanaan() + 400)) v(d) where pvm = '2026-12-06'
  on conflict (pvm) do nothing;
insert into paivan_visa_kysymykset (pvm, nro, juonto, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, jatko, tekija, paikka, lahde_tyyppi, aihe, peli, tila, quiz_id, question_id)
  select d, nro, juonto, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, jatko, tekija, paikka, lahde_tyyppi, aihe, peli, tila, quiz_id, question_id
  from paivan_visa_kysymykset, (values (helsinki_tanaan() - 400), (helsinki_tanaan() + 400)) v(d) where pvm = '2026-12-06'
  on conflict do nothing;

-- 1. Kohdistus: kelvollinen tallentuu, väärä hylätään, vanha kansi ilman kohdistusta kelpaa.
select pg_temp.kirjaa('kohdistus: kelvollinen {1,4,[5,3]} tallentuu',
  pg_temp.virhe($$update paivan_visa_paivat set kansi = kansi || '{"kohdistus":{"versio":1,"paajuttu":1,"nauha":4,"laatat":[5,3]}}' where pvm = '2026-12-06'$$) is null);
select pg_temp.kirjaa('kohdistus: kysymys 7 ei kelpaa nostoksi',
  pg_temp.virhe($$update paivan_visa_paivat set kansi = kansi || '{"kohdistus":{"versio":1,"paajuttu":7,"nauha":4,"laatat":[5,3]}}' where pvm = '2026-12-19'$$) like '%pääjutun numero%');
select pg_temp.kirjaa('kohdistus: sama numero kahdesti hylätään',
  pg_temp.virhe($$update paivan_visa_paivat set kansi = kansi || '{"kohdistus":{"versio":1,"paajuttu":1,"nauha":1,"laatat":[5,3]}}' where pvm = '2026-12-19'$$) like '%sama kysymys%');
select pg_temp.kirjaa('kohdistus: laattojen määrä tarkistetaan',
  pg_temp.virhe($$update paivan_visa_paivat set kansi = kansi || '{"kohdistus":{"versio":1,"paajuttu":1,"nauha":4,"laatat":[5]}}' where pvm = '2026-12-19'$$) like '%laattoja 2%');
select pg_temp.kirjaa('kohdistus: tuntematon versio hylätään',
  pg_temp.virhe($$update paivan_visa_paivat set kansi = kansi || '{"kohdistus":{"versio":2,"paajuttu":1}}' where pvm = '2026-12-19'$$) like '%versio%');
select pg_temp.kirjaa('kohdistus: vanha kansi ilman kohdistusta kelpaa',
  pg_temp.virhe($$update paivan_visa_paivat set juhla = juhla where pvm = '2026-12-20'$$) is null);
select pg_temp.kirjaa('kohdistus: 2.0-validaattori ei hylkää kohdistusavainta',
  coalesce(array_length(pv_kannen_virheet((select kansi from paivan_visa_paivat where pvm = '2026-12-06')), 1), 0) = 0);
select pg_temp.kirjaa('kohdistus: yksi-mallin kansi (ei nauhaa, ei laattoja) + pelkkä pääjuttu kelpaa',
  coalesce(array_length(kt_kohdistuksen_virheet('{"malli":"yksi","paajuttu":{},"nauha":null,"laatat":[],"kohdistus":{"versio":1,"paajuttu":2}}'), 1), 0) = 0);
select pg_temp.kirjaa('kohdistus: nauhan numero ilman nauhaa hylätään',
  kt_kohdistuksen_virheet('{"malli":"kaksi","nauha":null,"laatat":[],"kohdistus":{"versio":1,"paajuttu":2,"nauha":4}}')::text like '%ei ole nauhaa%');

-- 2. Hyväksyntävaatimus säilyy: luonnoskysymyksiä sisältävää päivää ei voi hyväksyä.
select pg_temp.kirjaa('hyväksyntä: luonnoksia sisältävä päivä hylätään',
  pg_temp.virhe($$update paivan_visa_paivat set tila = 'julkaistu' where pvm = '2026-12-19'$$) is not null);
select pg_temp.kirjaa('hyväksyntä: olemassa olevia luonnoksia ei merkitty tarkistetuiksi',
  (select count(*) from paivan_visa_kysymykset where pvm in ('2026-12-19', '2026-12-20') and tila = 'tarkistettu') = 0);

-- 3. Painostunniste syntyy hyväksyttäessä ja pysyy.
update paivan_visa_paivat set tila = 'julkaistu' where pvm in (helsinki_tanaan() - 400, helsinki_tanaan() + 400);
select pg_temp.kirjaa('painos: hyväksyntä antaa tunnisteen',
  (select count(painos) from paivan_visa_paivat where pvm in (helsinki_tanaan() - 400, helsinki_tanaan() + 400)) = 2);
select pg_temp.kirjaa('painos: julkaistua päivää ei voi muokata (2.0-lukitus)',
  pg_temp.virhe(format($$update paivan_visa_kysymykset set juonto = 'x' where pvm = %L and nro = 1$$, helsinki_tanaan() - 400)) is not null);
select pg_temp.kirjaa('painos: luonnoksella ei ole tunnistetta', (select painos from paivan_visa_paivat where pvm = '2026-12-19') is null);

-- 4. Näkyvyys julkisella avaimella: vain hyväksytty ja pvm <= tänään. Pilotin taulut eivät näy.
set local role anon;
select pg_temp.kirjaa('anon: eilinen hyväksytty näkyy', exists (select 1 from paivan_visa_paivat where pvm = helsinki_tanaan() - 400));
select pg_temp.kirjaa('anon: huominen hyväksytty ei näy', not exists (select 1 from paivan_visa_paivat where pvm = helsinki_tanaan() + 400));
select pg_temp.kirjaa('anon: huomisen kysymykset eivät näy', not exists (select 1 from paivan_visa_kysymykset where pvm = helsinki_tanaan() + 400));
select pg_temp.kirjaa('anon: luonnos ei näy', not exists (select 1 from paivan_visa_paivat where pvm = '2026-12-19'));
select pg_temp.kirjaa('anon: ehdotuksia ei voi lukea', pg_temp.virhe('select 1 from kahvitauko_ehdotukset') like '%permission denied%');
select pg_temp.kirjaa('anon: ajolokia ei voi lukea', pg_temp.virhe('select 1 from kahvitauko_ajot') like '%permission denied%');
select pg_temp.kirjaa('anon: kytkintaulua ei voi lukea', pg_temp.virhe('select 1 from kahvitauko_kytkimet') like '%permission denied%');
select pg_temp.kirjaa('anon: näkyvyyskytkin oletuksena pois', kahvitauko_julkinen_kytkin('nakyvyys') = false);
select pg_temp.kirjaa('anon: uutisajokytkin ei näy julkisesti', kahvitauko_julkinen_kytkin('uutisajo') = false);
select pg_temp.kirjaa('anon: ehdotusta ei voi viedä', pg_temp.virhe($$select kt_vie_ehdotus(gen_random_uuid(), 'x')$$) like '%permission denied%');
reset role;
select pg_temp.kirjaa('kytkimet: sarakkeen oletus on pois ja neljä kytkintä on olemassa',
  (select column_default from information_schema.columns where table_name = 'kahvitauko_kytkimet' and column_name = 'paalla') = 'false'
  and (select count(*) from kahvitauko_kytkimet) = 4);

-- 5. Ehdotuksen vienti: lukittu kohta, korvausten esto ja julkaistu päivä suojattu; muuten atominen vienti luonnokseksi.
insert into kahvitauko_ajot (id, pvm, tyyppi, tila, aineisto) values ('00000000-0000-4000-8000-000000000001', '2026-12-19', 'uutisajo', 'valmis', 'tallennettu');
insert into kahvitauko_ehdotukset (id, ajo_id, pvm, nro, sisalto, riippumattomia, yhdistelma) values
 ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-000000000001', '2026-12-19', 1,
  '{"juonto":"Testiuutinen tänään.","kysymys":"Mikä on testikysymys?","vaihtoehdot":["A","B","C","D"],"oikea":2,"selitys":"Selitys.","aihe":"Testi","lahde_nimi":"Testi"}', 2, 'vaihto1'),
 ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-000000000001', '2026-12-19', 2,
  '{"juonto":"Toinen testiuutinen.","kysymys":"Mikä on toinen?","vaihtoehdot":["A","B","C","D"],"oikea":0,"selitys":"Selitys.","aihe":"Testi 2","lahde_nimi":"Testi"}', 2, 'vaihto2');
update paivan_visa_kysymykset set lukittu = true where pvm = '2026-12-19' and nro = 2;
select pg_temp.kirjaa('lukitus: lukittua kohtaa ei korvata ehdotuksella',
  pg_temp.virhe($$select kt_vie_ehdotus('00000000-0000-4000-8000-0000000000e2', 'testi')$$) like '%lukittu%');
select pg_temp.kirjaa('lukitus: lukittua kohtaa ei voi muokata suoraan',
  pg_temp.virhe($$update paivan_visa_kysymykset set juonto = 'muutos' where pvm = '2026-12-19' and nro = 2$$) like '%lukittu%');
select pg_temp.kirjaa('lukitus: avaus ja muutos samassa päivityksessä onnistuu (vain admin)',
  pg_temp.virhe($$update paivan_visa_kysymykset set lukittu = false, juonto = juonto where pvm = '2026-12-19' and nro = 2$$) is null);
update paivan_visa_paivat set korvaukset_estetty = true where pvm = '2026-12-19';
select pg_temp.kirjaa('esto: korvausten esto päiväksi pitää',
  pg_temp.virhe($$select kt_vie_ehdotus('00000000-0000-4000-8000-0000000000e1', 'testi')$$) like '%estetty%');
update paivan_visa_paivat set korvaukset_estetty = false where pvm = '2026-12-19';
select pg_temp.kirjaa('vienti: kelvollinen ehdotus viedään',
  pg_temp.virhe($$select kt_vie_ehdotus('00000000-0000-4000-8000-0000000000e1', 'testi')$$) is null);
select pg_temp.kirjaa('vienti: kysymys jää luonnokseksi, versio kasvaa',
  (select tila = 'luonnos' and versio >= 2 and juonto = 'Testiuutinen tänään.' from paivan_visa_kysymykset where pvm = '2026-12-19' and nro = 1));
select pg_temp.kirjaa('vienti: samaa ehdotusta ei viedä kahdesti',
  pg_temp.virhe($$select kt_vie_ehdotus('00000000-0000-4000-8000-0000000000e1', 'testi')$$) like '%käsitelty%');
select pg_temp.kirjaa('vienti: päivä ei julkaistu viennistä', (select tila from paivan_visa_paivat where pvm = '2026-12-19') = 'luonnos');
insert into kahvitauko_ehdotukset (id, pvm, nro, sisalto) values ('00000000-0000-4000-8000-0000000000e3', helsinki_tanaan() + 400, 1, '{"juonto":"x"}');
select pg_temp.kirjaa('vienti: myöhäinen ajo ei muuta hyväksyttyä painosta',
  pg_temp.virhe($$select kt_vie_ehdotus('00000000-0000-4000-8000-0000000000e3', 'testi')$$) like '%jo hyväksytty%');

-- 6. Samanaikaiset ajot: vain yksi käynnissä oleva ajo per päivä ja tyyppi.
insert into kahvitauko_ajot (pvm, tyyppi) values ('2026-12-20', 'uutisajo');
select pg_temp.kirjaa('ajot: toinen samanaikainen ajo hylätään',
  pg_temp.virhe($$insert into kahvitauko_ajot (pvm, tyyppi) values ('2026-12-20', 'uutisajo')$$) like '%duplicate%');

-- 7. Varapainos kirjataan kerran päivässä julkisesta avaimesta, vain tälle päivälle.
set local role anon;
select kahvitauko_kirjaa_varapainos(helsinki_tanaan(), helsinki_tanaan() - 400);
select kahvitauko_kirjaa_varapainos(helsinki_tanaan(), helsinki_tanaan() - 400);
select kahvitauko_kirjaa_varapainos('2020-01-01', '2019-12-31');
reset role;
select pg_temp.kirjaa('varapainos: kirjataan kerran, vain tälle päivälle',
  (select count(*) from kahvitauko_tapahtumat where tyyppi = 'varapainos_kaytossa') = 1);

select format('%s %s', case when ok then 'OK  ' else 'FAIL' end, testi) from tulos order by nro;
select format('Yhteensä %s, epäonnistui %s', count(*), count(*) filter (where not ok)) from tulos;
rollback;
