-- PELIN EHDOTUSTEN MITTAUS (ehdotusmalli, kierros 2, Heikki 30.12.2026)
--   Kirjataan samalla kirjaa_nosto()-funktiolla kuin Päivän nostot, paikan mukaan:
--     jatko_visa_1 … jatko_visa_6   visarivin paikat
--     jatko_kaista_1, jatko_kaista_2  pelikaistat
--   p_intro = peli, jonka tuloksessa ehdotus näkyi (esim. kumpi:jaakiekko)
--   p_quiz = ehdotettu visa, p_kategoria = kaistalla ehdotettu peli
--   Päiväkohtaiset summat, ei henkilötietoja. Muut slotit toimivat ennallaan.

create table if not exists public.jatko_tilasto (
  paiva        date not null,
  peli         text not null,
  paikka       text not null,
  kohde        text not null,
  naytot       integer not null default 0,
  klikkaukset  integer not null default 0,
  primary key (paiva, peli, paikka, kohde)
);
alter table public.jatko_tilasto enable row level security;
revoke all on public.jatko_tilasto from anon, authenticated;

create or replace function public.kirjaa_nosto(p_slotti text, p_tapahtuma text, p_quiz uuid, p_intro text default null, p_kategoria text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kohde text;
begin
  if p_tapahtuma not in ('naytto', 'klikkaus') then
    return;
  end if;

  if p_slotti ~ '^jatko_(visa_[1-6]|kaista_[12])$' then
    if p_intro is null or p_intro !~ '^[a-z-]{2,12}:[a-z0-9-]{1,60}$' then
      return;
    end if;
    if p_slotti like 'jatko_visa_%' then
      select slug into v_kohde from public.quizzes where id = p_quiz and status = 'published';
    elsif p_kategoria ~ '^[a-z0-9-]{2,80}$' then
      v_kohde := p_kategoria;
    end if;
    if v_kohde is null then
      return;
    end if;
    insert into public.jatko_tilasto as t (paiva, peli, paikka, kohde, naytot, klikkaukset)
    values (public.helsinki_tanaan(), p_intro, substr(p_slotti, 7), v_kohde, (p_tapahtuma = 'naytto')::int, (p_tapahtuma = 'klikkaus')::int)
    on conflict (paiva, peli, paikka, kohde) do update set
      naytot      = t.naytot + excluded.naytot,
      klikkaukset = t.klikkaukset + excluded.klikkaukset;
    return;
  end if;

  if p_slotti not in ('paivan_visa', 'paivan_sankari', 'tiesitko') then
    return;
  end if;
  if not exists (select 1 from public.quizzes where id = p_quiz and status = 'published') then
    return;
  end if;
  insert into public.paivan_nosto_tilasto as t (paiva, slotti, quiz_id, intro_tila, kategoria, naytot, klikkaukset)
  values (
    public.helsinki_tanaan(), p_slotti, p_quiz,
    case when p_slotti = 'paivan_visa' and p_intro in ('A', 'B', 'C') then p_intro end,
    left(p_kategoria, 60),
    (p_tapahtuma = 'naytto')::int, (p_tapahtuma = 'klikkaus')::int
  )
  on conflict (paiva, slotti, quiz_id) do update set
    naytot      = t.naytot + excluded.naytot,
    klikkaukset = t.klikkaukset + excluded.klikkaukset,
    intro_tila  = coalesce(excluded.intro_tila, t.intro_tila),
    kategoria   = coalesce(excluded.kategoria, t.kategoria);
end
$$;
