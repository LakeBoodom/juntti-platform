-- VISOJEN MITTAUS (Heikki 25.12.2026, "Kyllä, uudet sarakkeet"). Ei uutta taulua eikä uusia rivejä.
-- Ajettu tuotantoon 25.12.2026 Supabase MCP:llä (visamittaus), ennen koodimuutosta. Vanha koodi toimii ennallaan.
-- 1) peli_tapahtumat, aloitusrivi: laite, viimeisin_kysymys (0 = Aloita painettu, ei vielä vastausta) ja yhteensa
--    (kysymysten määrä, sarake oli jo). Rivi päivittyy joka vastauksesta funktiolla kirjaa_eteneminen.
-- 2) quiz_plays: oikein ja kysymyksia loppuun pelatuista. score ja total (pisteitä) ennallaan. Vanhat rivit null.
-- 3) jatkuvuus_pelit: aloitus ilman yhtään vastausta ei ole aloitus viikkoseurannassa, joten luvut pysyvät vertailukelpoisina.

alter table public.peli_tapahtumat
  add column if not exists laite text check (laite in ('mobiili', 'tietokone')),
  add column if not exists viimeisin_kysymys smallint check (viimeisin_kysymys between 0 and 1000);
comment on column public.peli_tapahtumat.viimeisin_kysymys is 'Aloitusrivi: viimeisin vastattu kysymys (0 = aloitettu, ei vastattu). null = ei mitattu.';
grant insert (laite, viimeisin_kysymys) on public.peli_tapahtumat to anon, authenticated;

alter table public.quiz_plays
  add column if not exists oikein smallint,
  add column if not exists kysymyksia smallint;
alter table public.quiz_plays add constraint quiz_plays_oikein_check
  check (kysymyksia between 1 and 1000 and oikein between 0 and kysymyksia);
comment on column public.quiz_plays.oikein is 'Oikeiden vastausten määrä (25.12.2026 alkaen). score on pisteitä.';
comment on column public.quiz_plays.kysymyksia is 'Kysymysten määrä (25.12.2026 alkaen). total on enimmäispisteet.';
grant insert (oikein, kysymyksia) on public.quiz_plays to anon, authenticated;

-- kierros_id on selaimen arpoma UUID, jota kukaan muu ei näe: sen tietäminen on lupa päivittää juuri se kierros
-- (sama malli kuin merkitse_jaetuksi). Luku vain kasvaa.
create or replace function public.kirjaa_eteneminen(p_kierros_id text, p_kysymys integer)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.peli_tapahtumat
     set viimeisin_kysymys = p_kysymys
   where kierros_id = p_kierros_id
     and tapahtuma = 'aloitus'
     and created_at > now() - interval '1 day'
     and p_kysymys between 1 and coalesce(yhteensa, 1000)
     and viimeisin_kysymys < p_kysymys;
$$;
revoke all on function public.kirjaa_eteneminen(text, integer) from public, anon, authenticated;
grant execute on function public.kirjaa_eteneminen(text, integer) to anon, authenticated, service_role;

-- Näkymän määritelmä muuten ennallaan (20261220_jatkuvuus_mittaus.sql).
create or replace view public.jatkuvuus_pelit with (security_invoker = true) as
with raja as (
  select coalesce(min(created_at), 'infinity'::timestamptz) as alku
  from public.peli_tapahtumat where not testi and tapahtuma = 'valmis'
),
uusi as (
  select created_at as aika, session_id, pelimuoto, tapahtuma, entry, 'mittaus'::text as lahde
  from public.peli_tapahtumat where not testi and viimeisin_kysymys is distinct from 0
),
kv as (
  select session_id, quiz_id, created_at,
    case when created_at - lag(created_at) over (partition by session_id, quiz_id order by created_at) <= interval '30 min'
      then 0 else 1 end as uusi_yritys
  from public.kysymys_vastaukset
),
vanha as (
  select played_at, session_id, 'tietovisa', 'valmis', entry from public.quiz_plays where platform = 'tietoniekka'
  union all select created_at, session_id, 'tietovisa', 'aloitus', null from kv where uusi_yritys = 1
  union all select played_at, session_id, pelimuoto, 'valmis', entry from public.pelimuoto_pelit
  union all select played_at, session_id, 'tupla', 'valmis', entry from public.tupla_pelit
  union all select played_at, session_id, case when aihe = 'kelikamera' then 'kelikamera' else 'mika_maa' end, 'valmis', entry
    from public.vihjepeli_pelit where not coalesce(esikatselu, false)
  union all select played_at, session_id, 'rajanaapurit', 'valmis', entry from public.rajanaapurit_pelit
  union all select played_at, session_id, 'kuntaliitos', 'valmis', entry from public.kuntaliitos_pelit
  union all select played_at, session_id, 'junankuljettaja', 'valmis', entry from public.junankuljettaja_pelit
  union all select played_at, session_id, 'vaalipiiriketju', 'valmis', entry from public.vaalipiiriketju_pelit
  union all select created_at, session_id, 'kumpi', 'aloitus', null from public.kumpi_vastaukset where kysymys_nro = 1
  union all select created_at, session_id, 'kumpi', 'valmis', null from public.kumpi_vastaukset
    where (pelitapa in ('kierros', 'paivan') and kysymys_nro = 10) or (pelitapa = 'putki' and not oikein)
)
select u.aika, u.session_id, u.pelimuoto, u.tapahtuma, u.entry, u.lahde
from (
  select * from uusi
  union all
  select v.played_at, v.session_id, v.pelimuoto, v.tapahtuma, v.entry, 'vanha' from vanha v(played_at, session_id, pelimuoto, tapahtuma, entry), raja
  where v.played_at < raja.alku
) u
where u.session_id is not null and u.session_id <> 'anonymous' and u.session_id not like 'testi%'
  and not exists (select 1 from public.testiselaimet t where t.session_id = u.session_id);
revoke all on public.jatkuvuus_pelit from anon, authenticated;

notify pgrst, 'reload schema';
