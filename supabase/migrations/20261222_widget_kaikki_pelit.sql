-- Tietoniekka-widget (widget_tilanne): pelimäärään myös pelimuotojen pelit ja Älypelit (Heikki 20.12.2026).
-- EI VIELÄ AJETTU TUOTANTOON: ajetaan seuraavan tuotantoerän mukana Heikin luvalla.
--
-- Ennen: quiz_plays + Kumpi? + karttapelit + Kelikamera.
-- Lisätään:
--   * pelimuoto_pelit: kuvavisat, äänivisat, Järjestä, oma järjestys, Ikäjärjestys, Aikamatka, Kaksi totta,
--     Tähdet-pelit ja Sääniekka (kirjautuu tänne, kun se julkaistaan). Nämä eivät kirjaudu quiz_plays-tauluun,
--     joten tuplalaskentaa ei synny (GameClient: quiz.id → quiz_plays, muuten pelimuoto_pelit).
--   * alypelit_tapahtumat: aloitus = pelikerta, testiliikenne pois.
-- Pelaajamäärään lisätään pelimuoto_pelit.session_id (sama selaintunniste kuin quiz_plays). Älypelejä ei lisätä
-- pelaajiin: niiden vierailu_id vaihtuu 30 minuutin tauon jälkeen. Keskitulos pysyy visojen (quiz_plays) x/10:nä.

create or replace function public._widget_pelit(a timestamptz, b timestamptz)
returns integer
language sql
stable
set search_path to 'public'
as $function$
  select (
    (select count(*) from quiz_plays where played_at >= a and played_at < b)
  + (select count(distinct session_id) from kumpi_vastaukset where created_at >= a and created_at < b)
  + (select count(*) from karttapelit_tapahtumat where tapahtuma = 'aloitus' and not coalesce(testi,false) and created_at >= a and created_at < b)
  + (select count(distinct session_id) from kelikamera_tapahtumat where tyyppi = 'aloitus' and not coalesce(esikatselu,false) and aika >= a and aika < b)
  + (select count(*) from pelimuoto_pelit where played_at >= a and played_at < b)
  + (select count(*) from alypelit_tapahtumat where tapahtuma = 'aloitus' and not testi and created_at >= a and created_at < b)
  )::int
$function$;

create or replace function public.widget_tilanne()
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare
  v_tz text := 'Europe/Helsinki';
  v_paiva date := helsinki_tanaan();
  v_alku timestamptz := (v_paiva::timestamp at time zone v_tz);
  v_pv record;
  v_res jsonb;
begin
  select n.quiz_id, q.title, q.slug, n.naytot, n.klikkaukset into v_pv
  from paivan_nosto_tilasto n join quizzes q on q.id = n.quiz_id
  where n.paiva = v_paiva and n.slotti = 'paivan_visa' order by n.naytot desc limit 1;

  select jsonb_build_object(
    'paiva', v_paiva,
    'paivitetty', now(),
    'pelit', _widget_pelit(v_alku, now()),
    'pelit_eilen_samaan_aikaan', _widget_pelit(v_alku - interval '1 day', now() - interval '1 day'),
    'pelit_eilen', _widget_pelit(v_alku - interval '1 day', v_alku),
    'pelaajat', (select count(distinct s) from (
        select session_id s from quiz_plays where played_at >= v_alku
        union select session_id from kumpi_vastaukset where created_at >= v_alku
        union select session_id from kelikamera_tapahtumat where aika >= v_alku
        union select session_id from pelimuoto_pelit where played_at >= v_alku) x where s is not null),
    'jaot', (select count(*) from quiz_plays where played_at >= v_alku and shared),
    'ka_tanaan', (select round(avg(score::numeric*10/total),1) from quiz_plays where played_at >= v_alku and total > 0),
    'ka_7pv', (select round(avg(score::numeric*10/total),1) from quiz_plays where played_at >= v_alku - interval '6 days' and total > 0),
    'historia', (select jsonb_agg(jsonb_build_object('pv', d::date,
        'pelit', _widget_pelit((d::timestamp at time zone v_tz), least(((d + interval '1 day')::timestamp at time zone v_tz), now()))) order by d)
        from generate_series(v_paiva - 13, v_paiva, interval '1 day') d),
    'paivan_visa', case when v_pv.quiz_id is null then null else jsonb_build_object(
        'nimi', v_pv.title, 'slug', v_pv.slug, 'naytot', v_pv.naytot, 'klikkaukset', v_pv.klikkaukset,
        'pelit', (select count(*) from quiz_plays where quiz_id = v_pv.quiz_id and played_at >= v_alku)) end,
    'suosituimmat', coalesce((select jsonb_agg(t) from (
        select q.title nimi, q.slug, count(*) pelit, round(avg(p.score::numeric*10/nullif(p.total,0)),1) ka
        from quiz_plays p join quizzes q on q.id = p.quiz_id
        where p.played_at >= v_alku group by q.title, q.slug order by count(*) desc, q.title limit 8) t), '[]'::jsonb)
  ) into v_res;
  return v_res;
end $function$;
