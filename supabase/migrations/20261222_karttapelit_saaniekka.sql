-- SÄÄNIEKKA KARTTAPELIEN HUBIIN (julkaisu 22.12.2026). Karttapelit 2.4 -hubin mittaus (lib/karttamittaus.ts) kirjaa
-- Sääniekan kortin näytön ja napautuksen. Laajennetaan peli-rajoitetta; muut arvot ennallaan.
alter table public.karttapelit_tapahtumat drop constraint if exists karttapelit_tapahtumat_peli_check;
alter table public.karttapelit_tapahtumat add constraint karttapelit_tapahtumat_peli_check
  check (peli = any (array['rajanaapurit', 'osavaltiot', 'kuntaliitos', 'junankuljettaja', 'mika-maa', 'kelikamera', 'saaniekka']));
