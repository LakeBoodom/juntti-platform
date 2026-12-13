-- JOULUPELIT (Heikki 13.12.2026). EI AJETTU: ajetaan Heikin luvalla juuri ennen tuotantojulkaisua.

-- 1) Kaksi totta, yksi tarua -pelikerrat yhteiseen tauluun (avain = teema, esim. 'joulu', 'euroviisut').
alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check
  check (pelimuoto = any (array['kuvavisa', 'aanivisa', 'jarjesta', 'jarjesta_oma', 'ikajarjestys', 'tanaan', 'aikamatka', 'paivan_visa', 'kaksi_totta']));

-- 2) Lähdetarkistuksen korjaukset luonnoksiin.
-- Box Office Mojo: 232 908 679 $
update fact_attributes a set num_value = 232908679, display_value = '233 milj. dollaria'
  from fact_entities e where e.id = a.entity_id and e.name = 'Elf' and e.kind = 'film' and a.attr_key = 'film_box_usd' and e.status = 'draft';
-- Sävellys 1909 (Topeliuksen runo on vuodelta 1887)
update fact_attributes a set display_value = 'sävelletty 1909'
  from fact_entities e where e.id = a.entity_id and e.name = 'En etsi valtaa, loistoa' and a.attr_key = 'song_year' and e.status = 'draft';
-- 1931 = rakennustyöläisten oma kuusi, virallinen perinne alkoi 1933
update fact_entities set name = 'Rockefeller Centerin rakentajat pystyttivät ensimmäisen joulukuusen'
  where name = 'Rockefeller Centeriin pystytettiin ensimmäinen joulukuusi' and status = 'draft';
-- Televisiossa kerran jo 1962, joka vuosi vuodesta 1983
update fact_entities set name = 'Joulurauhan julistusta alettiin näyttää televisiossa joka vuosi'
  where name = 'Joulurauhan julistus näytettiin televisiossa ensimmäisen kerran' and status = 'draft';

-- 3) Julkaisu: 43 uutta kohdetta.
update fact_entities set status = 'published'
  where id in (select entity_id from _fact_joulu_20261213 where uusi) and status = 'draft';
