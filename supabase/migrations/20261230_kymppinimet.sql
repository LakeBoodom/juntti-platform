-- KYMPPINIMET (Heikin toteutusohje 30.12.2026): kokoelmien avausvisat nimetään kympeiksi. Alaotsikko ja osoite (slug) ennallaan.
-- EI VIELÄ AJETTU: esikatselu ja tuotanto lukevat samaa kantaa. Aja vasta julkaisussa, Heikin hyväksynnän jälkeen, ja poista
-- samalla esikatselun lib/kymppinimet.ts.
update public.quizzes q
set title = v.uusi || substring(q.title from ' – .*$')
from (values
  ('musiikin-sekavisa', 'Musiikin kymppi'),
  ('urheilun-sekavisa', 'Urheilun kymppi'),
  ('tieteen-sekavisa', 'Tieteen kymppi'),
  ('elokuvien-sekavisa', 'Elokuvien kymppi'),
  ('euroviisujen-sekavisa', 'Euroviisujen kymppi'),
  ('historian-sekavisa', 'Historian kymppi'),
  ('jalkapallon-sekavisa', 'Jalkapallon kymppi'),
  ('jaakiekon-sekavisa', 'Jääkiekon kymppi'),
  ('suomen-kaupunkien-sekavisa', 'Kaupunkien kymppi'),
  ('kulttuurin-sekavisa', 'Kulttuurin kymppi'),
  ('maantiedon-sekavisa', 'Maantiedon kymppi'),
  ('tv-sarjojen-sekavisa', 'TV:n kymppi'),
  ('nostalgiavisa-80-ja-90-luku', 'Nostalgian kymppi'),
  ('eduskuntavaalit-perusasiat-visa', 'Vaalien kymppi')
) as v(slug, uusi)
where q.slug = v.slug and q.title like '% – %';
