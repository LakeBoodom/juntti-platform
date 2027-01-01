-- KARTANLUKIJA (vaihe 5, 31.12.2026). Ajetaan samalla, kun peli viedään tuotantoon.
-- 1) Karttapelien mittaus hyväksyy pelin ja Vaalipiiriketjun (Karttapelit-hubi, PR 61). Muut arvot ennallaan.
alter table public.karttapelit_tapahtumat drop constraint if exists karttapelit_tapahtumat_peli_check;
alter table public.karttapelit_tapahtumat add constraint karttapelit_tapahtumat_peli_check
  check (peli = any (array['rajanaapurit', 'osavaltiot', 'kuntaliitos', 'junankuljettaja', 'mika-maa', 'kelikamera', 'saaniekka', 'kartanlukija', 'vaalipiiriketju']));

-- 2) Visasivun suositusmoottori: Kartanlukija rallivisojen Pelaa myös -peliksi (paino 5) ja kaupunkivisoihin samalla painolla
--    kuin Junankuljettaja (1,5). Suositukset päivittyvät yöajossa (laske_suositukset).
insert into public.quiz_aiheet (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, paino, lahde)
select 'peli', 'kartta:kartanlukija', 'osio', 'ralli', 5, 'kasin'
union all
select 'peli', 'kartta:kartanlukija', aihe_tyyppi, aihe_avain, paino, 'kasin'
from public.quiz_aiheet where kohde_tyyppi = 'peli' and kohde_id = 'kartta:junankuljettaja' and aihe_tyyppi = 'osio'
on conflict do nothing;
