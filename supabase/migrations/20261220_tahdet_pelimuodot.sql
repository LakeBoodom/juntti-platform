-- Tähdet ja legendat -pelien kirjaus pelimuoto_pelit-tauluun (Heikki hyväksyi julkaisun 20.12.2026).
-- Lisää pelimuodot kuka_olen, kuka_kuvassa, tahtivisa, kumpi_syntyi. kaksi_totta oli jo sallittu.
-- Ajettu tuotantoon Supabase MCP:llä 20.12.2026. visibility_tier-saraketta EI ajettu (ks. supabase/tahdet/).
-- Peruutus: aja sama ilman neljää uutta arvoa (edellinen lista 20261216_joulupelit.sql).
begin;
alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check check (pelimuoto = any (array[
  'kuvavisa','aanivisa','jarjesta','jarjesta_oma','ikajarjestys','tanaan','aikamatka','paivan_visa','kaksi_totta','saaniekka',
  'kuka_olen','kuka_kuvassa','tahtivisa','kumpi_syntyi'
]::text[]));
commit;
