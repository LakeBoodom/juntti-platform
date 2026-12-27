-- Visasivun haaste (Heikki 27.12.2026): iso teksti visan nimen rinnalla ennen peliä. Tekstit kirjoitetaan kantaan erikseen.
alter table public.quizzes
  add column if not exists haaste text check (char_length(haaste) between 1 and 40);
comment on column public.quizzes.haaste is
  'Visasivun haaste ennen peliä, enintään 40 merkkiä. H1 ja title pysyvät visan nimenä. null = ei haastetta. (Heikki 27.12.2026)';
