-- SANAETSIVÄN JA KAHVISUDOKUN MITTAUS (Heikki 31.12.2026). AJETTU tuotantoon 31.12.2026 (Heikin lupa).
-- Vain laajennus: sallii kaksi uutta peliä ja passin, jonka koko kasvaa pelien määrän mukana. Vanhat rivit eivät muutu.
-- Ilman tätä alypelit_tapahtumat (vihjeet, kesto, lähde) hylkäisi uusien pelien rivit.
begin;

alter table public.alypelit_tapahtumat drop constraint alypelit_tapahtumat_peli_check;
alter table public.alypelit_tapahtumat add constraint alypelit_tapahtumat_peli_check check (peli in (
  'kerrostalokyttaaja', 'sanasokkelo', 'rakenna-rivi', 'etsi-virhe', 'loyda-yhteys', 'joukko', 'leffailta',
  'sanaetsiva', 'kahvisudoku'));
alter table public.alypelit_tapahtumat drop constraint alypelit_tapahtumat_passi_check;
alter table public.alypelit_tapahtumat add constraint alypelit_tapahtumat_passi_check check (passi between 0 and 20);

commit;
