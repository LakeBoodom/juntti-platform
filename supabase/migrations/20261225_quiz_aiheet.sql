-- VISASIVUN SUOSITUSMOOTTORI, osa 1: aihetaulu (Heikki 25.12.2026, CLAUDE_CODE_BRIEF_VISASIVU_SUOSITUSMOOTTORI §2).
-- Ajettu tuotantoon 25.12.2026 Supabase MCP:llä (quiz_aiheet). Pelkkä lisäys: yksikään nykyinen sivu ei lue tauluja.
-- lahde = 'johdettu' lasketaan uudelleen joka yö (laske_johdetut_aiheet). lahde = 'kasin' säilyy aina.
-- Samalla kohteella voi olla sama aihe kummastakin lähteestä: laskenta käyttää suurempaa painoa.

create table public.quiz_aiheet (
  kohde_tyyppi text not null check (kohde_tyyppi in ('visa', 'peli')),
  kohde_id     text not null,
  aihe_tyyppi  text not null check (aihe_tyyppi in
    ('kokoelma', 'alakokoelma', 'laji', 'osio', 'paikkakunta', 'henkiloryhma', 'henkilo', 'seura', 'aihesana')),
  aihe_avain   text not null check (aihe_avain <> '' and aihe_avain = btrim(aihe_avain)),
  paino        numeric(4,1) not null check (paino > 0 and paino <= 10),
  lahde        text not null default 'kasin' check (lahde in ('johdettu', 'kasin')),
  created_at   timestamptz not null default now(),
  primary key (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, lahde)
);
create index quiz_aiheet_aihe_idx on public.quiz_aiheet (aihe_tyyppi, aihe_avain);
comment on table public.quiz_aiheet is 'Visojen ja pelien aiheet suositusmoottorille. johdettu = lasketaan joka yö, kasin = säilyy.';
comment on column public.quiz_aiheet.kohde_id is 'visa: quizzes.id. peli: pelin tunniste, esim. kumpi:liiga, jarjesta:presidentit, mega:sm-liiga-megavisa.';
comment on column public.quiz_aiheet.aihe_avain is 'henkilo: celebrities.id. seura: fact_entities.id (kind team). Muut: pienellä, ä→a, ö→o, å→a, väli→väliviiva (hameenlinna, huvipuistot).';
alter table public.quiz_aiheet enable row level security;
revoke all on public.quiz_aiheet from anon, authenticated;

-- Tarkistetaan, että käsin kirjoitettu rivi osoittaa olemassa olevaan visaan, henkilöön ja seuraan.
create or replace function public.quiz_aiheet_tarkista() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.kohde_tyyppi = 'visa' and not exists (select 1 from public.quizzes q where q.id::text = new.kohde_id) then
    raise exception 'quiz_aiheet: visaa % ei ole', new.kohde_id;
  end if;
  if new.aihe_tyyppi = 'henkilo' and not exists (select 1 from public.celebrities c where c.id::text = new.aihe_avain) then
    raise exception 'quiz_aiheet: henkilöä % ei ole (käytä celebrities.id)', new.aihe_avain;
  end if;
  if new.aihe_tyyppi = 'seura' and not exists (select 1 from public.fact_entities e where e.id::text = new.aihe_avain and e.kind = 'team') then
    raise exception 'quiz_aiheet: seuraa % ei ole (käytä fact_entities.id, kind team)', new.aihe_avain;
  end if;
  if new.aihe_tyyppi not in ('henkilo', 'seura') and new.aihe_avain !~ '^[a-z0-9-]+$' then
    raise exception 'quiz_aiheet: avain % saa sisältää vain merkkejä a-z, 0-9 ja -', new.aihe_avain;
  end if;
  return new;
end $$;
create trigger quiz_aiheet_tarkista before insert or update on public.quiz_aiheet
  for each row when (new.lahde = 'kasin') execute function public.quiz_aiheet_tarkista();

create or replace function public.aihe_avain(t text) returns text
language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(translate(lower(btrim(t)), 'äöåéüáóíøæ', 'aoaeuaoioa'), '[^a-z0-9]+', '-', 'g'), '-')
$$;

-- Johdetut aiheet (briefin taulukko ja painot). Mukana julkaistut visat ilman lasten visoja.
create or replace function public.laske_johdetut_aiheet() returns integer
language plpgsql set search_path = '' as $$
declare n integer;
begin
  delete from public.quiz_aiheet where kohde_tyyppi = 'visa' and lahde = 'johdettu';
  insert into public.quiz_aiheet (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, paino, lahde)
  with v as (
    select * from public.quizzes where status = 'published' and lasten_aihe is null
  ), h as (
    select c.*, v.id as quiz_id from public.celebrities c join v on v.id = c.trivia_quiz_id
  ), lajitagi (tag, laji) as (values
    -- Urheiluvisat, joilta genre puuttuu: laji osiosta. Ilman tätä lajisääntö ei tunnistaisi esim. koripallovisaa.
    ('koripallo','koripallo'), ('salibandy','salibandy'), ('lentopallo','lentopallo'), ('golf','golf'), ('tennis','tennis'),
    ('darts','darts'), ('kasipallo','kasipallo'), ('jaapallo','jaapallo'), ('f1','moottoriurheilu'), ('ralli','moottoriurheilu'),
    ('alppihiihto','talviurheilu'), ('makihyppy','talviurheilu'), ('maastohiihto','talviurheilu'), ('ampumahiihto','talviurheilu'),
    ('yhdistetty','talviurheilu'), ('leijonat','jaakiekko'), ('nhl','jaakiekko'), ('mestis','jaakiekko'), ('liigaseurat','jaakiekko'),
    ('liigan-kohokohdat','jaakiekko'), ('valioliiga','jalkapallo'), ('valioliigan-seurat','jalkapallo'), ('mestarien-liiga','jalkapallo'),
    ('suurseurat','jalkapallo'), ('suomalaiset-euroopassa','jalkapallo')
  ), kaikki (quiz_id, tyyppi, avain, paino) as (
    select id, 'kokoelma', public.aihe_avain(collection), 1 from v where collection is not null
    union all select id, 'alakokoelma', public.aihe_avain(subcollection), 2 from v where subcollection is not null
    union all select id, 'laji', public.aihe_avain(genre), 5 from v where genre is not null
    union all select v.id, 'laji', l.laji, 5 from v join lajitagi l on l.tag = any (v.section_tags) where v.genre is null and v.collection = 'urheilu'
    union all select quiz_id, 'laji', public.aihe_avain(laji), 3 from h where laji is not null
    union all select v.id, 'osio', public.aihe_avain(t), case when t like 'kaupungit-%' then 2 else 3 end from v, unnest(v.section_tags) t
    union all select v.id, 'paikkakunta', public.aihe_avain(p), 5 from v, unnest(v.paikkakunnat) p
    union all select v.id, 'paikkakunta', k.slug, 7 from v join public.kaupungit k on k.kaupunkivisa_quiz_id = v.id
    -- birth_place on taivutettu ("Helsingissä, Suomi"): kaupungin inessiivistä saadaan sama avain kuin visoilla (helsinki).
    union all select quiz_id, 'paikkakunta', coalesce(k.slug, public.aihe_avain(split_part(birth_place, ',', 1))), 1.5
      from h left join public.kaupungit k on lower(k.inessiivi) = lower(btrim(split_part(h.birth_place, ',', 1)))
      where birth_place is not null
    union all select quiz_id, 'henkiloryhma', public.aihe_avain(ryhma), 2 from h where ryhma is not null
    union all select quiz_id, 'henkilo', id::text, 5 from h
    union all select v.id, 'henkilo', r.celebrity_id::text, 1.5 from public.celebrity_related_quizzes r join v on v.id = r.quiz_id
      /* score 0 = nimi vain väärässä vastausvaihtoehdossa tai pelkkä sukunimi: ei kerro visan aiheesta (Heikki 27.12.2026). */
      where r.reason is distinct from 'estetty' and r.score >= 1
    union all select v.id, 'seura', e.id::text, 6 from v join public.fact_entities e
      on e.kind = 'team' and v.title ~ ('(^|[^[:alnum:]])' || regexp_replace(e.name, '([().+*?\[\]\\-])', '\\\1', 'g') || '($|[^[:alnum:]])')
      where v.collection = 'urheilu'
    union all select h.quiz_id, 'seura', t.id::text, 3 from h
      join public.fact_entities p on p.celebrity_id = h.id
      join public.fact_relationships r on r.from_entity = p.id and r.rel_type = 'played_for'
      join public.fact_entities t on t.id = r.to_entity and t.kind = 'team'
  )
  select 'visa', quiz_id::text, tyyppi, avain, max(paino), 'johdettu' from kaikki where avain <> '' group by 2, 3, 4;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.laske_johdetut_aiheet(), public.quiz_aiheet_tarkista(), public.aihe_avain(text) from public, anon, authenticated;
grant execute on function public.laske_johdetut_aiheet(), public.aihe_avain(text) to service_role;

-- Käsin tehtävää työtä varten: rivit nimillä.
create view public.quiz_aiheet_nimet with (security_invoker = true) as
select a.*, coalesce(q.title, a.kohde_id) as kohde_nimi, q.slug,
  coalesce(c.name, e.name, a.aihe_avain) as aihe_nimi
from public.quiz_aiheet a
left join public.quizzes q on a.kohde_tyyppi = 'visa' and q.id::text = a.kohde_id
left join public.celebrities c on a.aihe_tyyppi = 'henkilo' and c.id::text = a.aihe_avain
left join public.fact_entities e on a.aihe_tyyppi = 'seura' and e.id::text = a.aihe_avain;
revoke all on public.quiz_aiheet_nimet from anon, authenticated;

select public.laske_johdetut_aiheet();
