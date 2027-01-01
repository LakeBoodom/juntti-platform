-- Pelin tuloksen Kokeile visaa (vaihe B, Heikki 1.1.2027): mittauksen paikka 13. Vain lisää sallitun arvon.
alter table public.seuraavaksi_tapahtumat drop constraint if exists seuraavaksi_tapahtumat_paikka_check;
alter table public.seuraavaksi_tapahtumat add constraint seuraavaksi_tapahtumat_paikka_check check (paikka between 0 and 13);
