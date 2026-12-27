-- Aihesana arkkitehtuuri: Rakennukset-kuvavisa nousee rakennuksista kertoville visoille Maalausten sijaan (27.12.2026).
insert into public.quiz_aiheet (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, paino, lahde)
select 'visa', id::text, 'laji', 'arkkitehtuuri', case when slug like 'alvar%' then 3 else 5 end, 'kasin' from public.quizzes
  where slug in ('suomen-tunnetuimmat-rakennukset', 'maailman-korkeimmat-rakennukset-visa', 'alvar-aalto-tiedatko-mestarin', 'alvar-aalto-muotojen-mestari')
union all select 'peli', 'kuvavisa:rakennukset', 'laji', 'arkkitehtuuri', 5, 'kasin'
on conflict do nothing;
