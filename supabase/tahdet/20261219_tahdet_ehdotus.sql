-- TÄHDET JA LEGENDAT — MIGRAATIOEHDOTUS (19.12.2026). EI AJETTU. Ajetaan vain Heikin luvalla ennen tuotantojulkaisua.
-- Kansio supabase/tahdet/ on tarkoituksella migrations-kansion ulkopuolella, jottei tätä ajeta vahingossa.
-- Esiversio ei tarvitse kumpaakaan osaa: näkyvyys tulee paikallisesta luokittelusta (lib/tahdet/nakyvyys.ts)
-- ja pelikirjaus on pois päältä kaikkialla muualla kuin tuotannossa (lib/tahdet/kirjaus.ts).

begin;

-- 1) Uudet pelimuodot yhteiseen pelikertatauluun (kaksi_totta on jo sallittu).
alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check
  check (pelimuoto = any (array['kuvavisa', 'aanivisa', 'jarjesta', 'jarjesta_oma', 'ikajarjestys', 'tanaan', 'aikamatka',
    'paivan_visa', 'kaksi_totta', 'saaniekka', 'kuka_olen', 'kuka_kuvassa', 'tahtivisa', 'kumpi_syntyi']));

-- 2) Valinnainen: kolmijakoinen näkyvyysluokka henkilöille (1 = A, 2 = B, 3 = C). Tyhjä = C.
--    Ei koske priority-, is_hero- eikä paivan_sankari-kenttiä. Taso on sisäinen, sitä ei näytetä käyttöliittymässä.
alter table public.celebrities add column if not exists visibility_tier smallint
  check (visibility_tier between 1 and 3);
comment on column public.celebrities.visibility_tier is
  'Tähdet ja legendat: 1 = A (nostot ja yleiset pelit), 2 = B (synttärinostot), 3 = C (vain haku, A–Ö ja kalenteri). Null = 3.';
--    Arvot täytetään erikseen hyväksytystä luokittelusta (nakyvyys.csv, 385 henkilöä), ei tällä tiedostolla.

commit;

-- PERUUTUS (rollback):
-- begin;
-- alter table public.celebrities drop column if exists visibility_tier;
-- delete from public.pelimuoto_pelit where pelimuoto in ('kuka_olen', 'kuka_kuvassa', 'tahtivisa', 'kumpi_syntyi');
-- alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
-- alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check
--   check (pelimuoto = any (array['kuvavisa', 'aanivisa', 'jarjesta', 'jarjesta_oma', 'ikajarjestys', 'tanaan', 'aikamatka',
--     'paivan_visa', 'kaksi_totta', 'saaniekka']));
-- commit;
