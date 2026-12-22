-- Visasivu 2.0: 1. kysymys kertoo visan pääkuvan aiheesta (Heikki 22.12.2026). Vain järjestys vaihtuu.
--  UMK: kuvassa Windows95man → farkkumuna ensin. Suomi Euroviisuissa: kuvassa Käärijä → Liverpool 2023 ensin.
--  Eduskuntatalo: kuvassa istuntosali → suullinen kyselytunti ensin (vuoden 1908 arkkitehtikilpailu oli liian vaikea aloitus).
begin;
with uusi as (
  select x.id, row_number() over (partition by x.quiz_id order by (x.question_text like 'Mistä Teemu Keisteri%' or x.question_text like 'Käärijä sijoittui Liverpoolissa%'
    or x.question_text like 'Minä viikonpäivänä eduskunnan täysistunto%') desc, x.sort_order) - 1 as nro
  from public.questions x join public.quizzes q on q.id = x.quiz_id
  where q.slug in ('umk-uuden-musiikin-kilpailu', 'suomi-euroviisuissa', 'eduskuntatalo-graniittia-pylvaita-ja-salaisia-istuntoja')
)
update public.questions x set sort_order = uusi.nro from uusi where uusi.id = x.id and x.sort_order <> uusi.nro;
commit;
