-- Aikamatkan pelikerrat pelimuoto_pelit-tauluun (Heikki 7.12.2026). Vuosipeleillä ei ole quizzes-riviä:
-- avain = '1994' tai '1990-luku', taso = 'vuosi' / 'vuosikymmen'. Ajettu Supabase MCP:llä 7.12.2026.
alter table public.pelimuoto_pelit drop constraint pelimuoto_pelit_pelimuoto_check;
alter table public.pelimuoto_pelit add constraint pelimuoto_pelit_pelimuoto_check
  check (pelimuoto = any (array['kuvavisa'::text, 'aanivisa'::text, 'jarjesta'::text, 'jarjesta_oma'::text, 'ikajarjestys'::text, 'tanaan'::text, 'aikamatka'::text]));
