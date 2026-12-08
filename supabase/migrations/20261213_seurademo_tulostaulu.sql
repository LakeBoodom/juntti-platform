-- Seurademo (HC TPS, 3.12.2026): viikkovisan tulostaulu.
-- Taulua ei lueta eikä kirjoiteta suoraan: RLS on päällä ilman käytäntöjä,
-- ja kaikki kulkee kahden funktion kautta. Pisteet lasketaan demossa selaimessa;
-- tuotantoversiossa pisteytys siirretään palvelimelle (ks. CC_BRIEF_TPS_DEMO.md).

create table if not exists public.seurademo_tulokset (
  id uuid primary key default gen_random_uuid(),
  seura text not null,
  viikko text not null,
  nimimerkki text not null,
  pisteet integer not null,
  oikein smallint not null,
  kesto_ms integer not null,
  session_id text not null,
  created_at timestamptz not null default now(),
  constraint seurademo_tulokset_kerran unique (seura, viikko, session_id)
);

comment on table public.seurademo_tulokset is
  'Seurademon viikkovisan tulokset: yksi rivi per seura, ISO-viikko ja selain. Kirjoitus vain seurademo_tallenna()-funktiolla, luku seurademo_tulostaulu()-funktiolla.';

create index if not exists seurademo_tulokset_jarjestys
  on public.seurademo_tulokset (seura, viikko, pisteet desc, kesto_ms asc, created_at asc);

alter table public.seurademo_tulokset enable row level security;
revoke all on public.seurademo_tulokset from anon, authenticated;

create or replace function public.seurademo_viikko()
returns text
language sql
stable
set search_path to 'public', 'pg_temp'
as $$ select to_char((now() at time zone 'Europe/Helsinki')::date, 'IYYY"-W"IW') $$;

create or replace function public.seurademo_tulostaulu(p_seura text, p_viikko text, p_session text default null)
returns table (sija integer, nimimerkki text, pisteet integer, oikein smallint, oma boolean)
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select (row_number() over (order by t.pisteet desc, t.kesto_ms asc, t.created_at asc))::integer,
         t.nimimerkki, t.pisteet, t.oikein,
         (p_session is not null and t.session_id = p_session)
    from seurademo_tulokset t
   where t.seura = p_seura and t.viikko = p_viikko
   order by t.pisteet desc, t.kesto_ms asc, t.created_at asc
   limit 50
$$;

create or replace function public.seurademo_tallenna(
  p_seura text, p_nimimerkki text, p_pisteet integer, p_oikein integer, p_kesto_ms integer, p_session text
)
returns text
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_viikko text := seurademo_viikko();
  v_nimi text := btrim(regexp_replace(coalesce(p_nimimerkki, ''), '\s+', ' ', 'g'));
begin
  if p_seura is distinct from 'tps' then raise exception 'tuntematon seura'; end if;
  if char_length(v_nimi) < 2 or char_length(v_nimi) > 16 then raise exception 'nimimerkki 2–16 merkkiä'; end if;
  if p_pisteet is null or p_pisteet < 0 or p_pisteet > 1500 then raise exception 'pisteet eivät kelpaa'; end if;
  if p_oikein is null or p_oikein < 0 or p_oikein > 10 then raise exception 'oikein ei kelpaa'; end if;
  if p_pisteet > p_oikein * 150 then raise exception 'pisteet eivät kelpaa'; end if;
  if p_kesto_ms is null or p_kesto_ms < 0 or p_kesto_ms > 600000 then raise exception 'kesto ei kelpaa'; end if;
  if p_session is null or char_length(p_session) < 8 or char_length(p_session) > 64 then raise exception 'istunto puuttuu'; end if;
  if (select count(*) from seurademo_tulokset where seura = p_seura and viikko = v_viikko) >= 1000 then
    raise exception 'tulostaulu on täynnä';
  end if;

  insert into seurademo_tulokset (seura, viikko, nimimerkki, pisteet, oikein, kesto_ms, session_id)
  values (p_seura, v_viikko, v_nimi, p_pisteet, p_oikein::smallint, p_kesto_ms, p_session)
  on conflict on constraint seurademo_tulokset_kerran do nothing;

  return v_viikko;
end;
$$;

revoke all on function public.seurademo_viikko() from public, anon, authenticated;
revoke all on function public.seurademo_tulostaulu(text, text, text) from public;
revoke all on function public.seurademo_tallenna(text, text, integer, integer, integer, text) from public;
grant execute on function public.seurademo_tulostaulu(text, text, text) to anon, authenticated, service_role;
grant execute on function public.seurademo_tallenna(text, text, integer, integer, integer, text) to anon, authenticated, service_role;
grant execute on function public.seurademo_viikko() to service_role;
