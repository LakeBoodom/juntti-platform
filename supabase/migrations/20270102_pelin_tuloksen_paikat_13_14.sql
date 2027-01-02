-- Pelin tuloksen mittauspaikat (Heikki 1.–2.1.2027): 13 = Kokeile visaa, 14 = seuraava peli auki. Vain lisää sallitut arvot.
alter table public.seuraavaksi_tapahtumat drop constraint if exists seuraavaksi_tapahtumat_paikka_check;
alter table public.seuraavaksi_tapahtumat add constraint seuraavaksi_tapahtumat_paikka_check check (paikka between 0 and 14);
