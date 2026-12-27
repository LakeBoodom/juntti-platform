-- VISASIVUN SUOSITUSMOOTTORI, osa 2: pelien aiheet, poikkeukset, pisteytys, vaihtelusääntö ja yöajo
-- (Heikki 25.12.2026, CLAUDE_CODE_BRIEF_VISASIVU_SUOSITUSMOOTTORI §3–5, §7–8). Ajettu kantaan 25.–27.12.2026 (MCP-migraatiot quiz_suositukset, _nopeutus, _nopeutus_2, _viritys, _korjaukset_1; tässä lopputulos).
-- Pelien nimet, osoitteet ja näkyvyys (kausi, julkaisu) ovat koodissa: apps/tietoniekka/lib/suositukset/pelit.ts.

-- ── Pelien aiheet (kasin). Pelin tunniste = laji:slug. Uusi peli = rivit tähän tauluun + pelit.ts tunnistaa slugin.
-- Muoto: aihetyyppi paino avain,avain; … (@kaupungit ja @euroviisut = kaikki niiden osiot). ──
insert into public.quiz_aiheet (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, paino, lahde)
with x (peli, aiheet) as (values
  ('kumpi:liiga', 'laji 2.5 jaakiekko; osio 3 liigaseurat,liigan-kohokohdat,derbyt'),
  ('kumpi:suomikiekon-legendat', 'laji 4 jaakiekko; osio 3 leijonat,nhl'),
  ('kumpi:jalkapallo', 'laji 4 jalkapallo; osio 3 suomalaiset-euroopassa'),
  ('kumpi:urheilu', 'laji 4 talviurheilu,yleisurheilu; laji 2 koripallo,lentopallo,pesapallo,kamppailulajit,muu-urheilu; laji 1.5 moottoriurheilu; osio 3 talviurheilu,talviolympialaiset,koripallo,lentopallo,urheiluhistoria; osio 2.5 f1'),
  ('kumpi:musiikki', 'laji 5 musiikki; laji 4 hiphop; osio 3 suomipop,suomirock,pop-supertahdet,rap-hiphop,suomirap,musiikki-ilmiot; osio 2 musiikki-nayttamo'),
  ('kumpi:euroviisut', 'laji 1 musiikki; osio 4 @euroviisut'),
  ('kumpi:nostalgia', 'osio 3 nostalgia'),
  ('kumpi:tv-sarjat', 'laji 3 komedia,draama,rikosdraama,scifi,animaatio,tosi-tv,visailu; osio 3 komedia,draama,rikos,fantasia,reality'),
  ('kumpi:elokuvat', 'laji 5 elokuva; laji 3 nayttelija; laji 1 komedia,draama,animaatio,scifi; osio 3 hollywood,elokuvaklassikot,kotimaiset-elokuvat,ohjaajat'),
  ('kumpi:politiikka', 'laji 5 politiikka'),
  ('kumpi:suomi', 'osio 3 @kaupungit'),
  ('kumpi:maailma', 'osio 3 maapallon-ennatykset,matkakohteet'),
  ('kumpi:luonto', 'osio 3 elaimet,maastot-vedet,kasvit-sienet,kaupungit-tunturit'),
  ('kumpi:historia', 'osio 3 historian-teemat,esihistoria; osio 2 ruotsin-aika,autonomia,itsenaisyys,sodat,jalleenrakennus,nykyaika,itsenaisyyspaiva'),
  ('kumpi:suomen-historia', 'osio 3 ruotsin-aika,autonomia,itsenaisyys,sodat,jalleenrakennus,nykyaika,itsenaisyyspaiva'),
  ('kumpi:yritykset', 'laji 5 talous'),
  ('kumpi:suomalaiset-yritykset', 'laji 4 talous'),
  ('kumpi:tiede', 'laji 5 tiede; osio 3 keksinnot-ja-tiedehistoria,fysiikka-kemia-matematiikka,maa-ja-avaruus; osio 2 elama-ja-ihminen'),
  ('kumpi:kirjat', 'laji 5 kirjallisuus; osio 3 kirjallisuus-tarinat'),
  ('kumpi:joulu', 'osio 3 joulu,lucia'),
  ('jarjesta:presidentit', 'laji 2 politiikka'),
  ('jarjesta:paaministerit', 'laji 2 politiikka'),
  ('jarjesta:paaministerit-kesto', 'laji 1.5 politiikka'),
  ('jarjesta:eduskunta-pisimpaan', 'laji 3 politiikka'),
  ('jarjesta:eduskuntaryhmat', 'laji 2.5 politiikka'),
  ('jarjesta:puolueet-ika', 'laji 2.5 politiikka'),
  ('jarjesta:vaalipiirit-paikat', 'laji 1.5 politiikka'),
  ('jarjesta:tunturit-korkeus', 'osio 5 kaupungit-tunturit; osio 3 maastot-vedet'),
  ('jarjesta:vuoret-korkeus', 'osio 3 maapallon-ennatykset'),
  ('jarjesta:jarvet-pinta-ala', 'osio 3 maastot-vedet'),
  ('jarjesta:kansallispuistot-pinta-ala', 'osio 2.5 maastot-vedet; osio 2 kasvit-sienet'),
  ('jarjesta:kaupungit-asukasluku', 'osio 3 @kaupungit'),
  ('jarjesta:maakunnat-pinta-ala', 'osio 2 @kaupungit'),
  ('jarjesta:euroviisut-suomen-edustajat', 'osio 4 euroviisut-suomi-umk,euroviisut-suomi; osio 3 euroviisut-artistit,euroviisut-historia; laji 0.5 musiikki'),
  ('jarjesta:euroviisut-suomen-sijoitukset', 'osio 4 euroviisut-suomi-umk,euroviisut-suomi; osio 3 euroviisut-artistit,euroviisut-historia; laji 0.5 musiikki'),
  ('jarjesta:euroviisut-voittajat', 'osio 4 euroviisut-voittajat,euroviisut-historia; laji 0.5 musiikki'),
  ('jarjesta:nostalgia-tv-sarjat', 'osio 2.5 nostalgia; laji 1 komedia,draama,rikosdraama'),
  ('jarjesta:nostalgia-80-ja-90-luvun-suomi', 'osio 3 nostalgia'),
  ('jarjesta:nostalgia-suomen-euroviisut', 'osio 3 euroviisut-suomi,euroviisut-suomi-umk; osio 1 nostalgia; laji 0.5 musiikki'),
  ('jarjesta:joululaulut', 'osio 3 joulu'),
  ('jarjesta:jouluelokuvat', 'osio 2.5 joulu'),
  ('jarjesta:joulun-perinteet', 'osio 3 joulu,lucia'),
  ('jarjesta:uusi-vuosi-alkaa', 'osio 5 uusivuosi'),
  ('jarjesta:tv-sarjat-alkamisvuosi', 'osio 3 komedia,draama,rikos,fantasia,reality; laji 2.5 komedia,draama,rikosdraama,scifi,animaatio,tosi-tv,visailu'),
  ('jarjesta:tv-sarjat-kaudet', 'osio 2.5 komedia,draama,rikos,fantasia,reality; laji 2 komedia,draama,rikosdraama,scifi,animaatio,tosi-tv,visailu'),
  ('jarjesta:elokuvat-ilmestymisvuosi', 'osio 3 hollywood,elokuvaklassikot,ohjaajat,kotimaiset-elokuvat; laji 3 elokuva,nayttelija; laji 0.5 komedia,draama,animaatio,scifi'),
  ('jarjesta:elokuvat-oscarit', 'osio 2.5 hollywood,elokuvaklassikot,ohjaajat; laji 2.5 elokuva,nayttelija; laji 0.5 komedia,draama,animaatio,scifi'),
  ('jarjesta:elokuvat-lipputulot', 'osio 2 hollywood,elokuvaklassikot,ohjaajat; laji 2 elokuva,nayttelija; laji 0.5 komedia,draama,animaatio,scifi'),
  ('jarjesta:keksinnot', 'osio 4 keksinnot-ja-tiedehistoria; osio 2.5 fysiikka-kemia-matematiikka; laji 2.5 tiede'),
  ('jarjesta:yritykset-perustamisvuosi', 'laji 4.5 talous'),
  ('jarjesta:tieteen-kaannekohdat', 'osio 3 keksinnot-ja-tiedehistoria,fysiikka-kemia-matematiikka,maa-ja-avaruus,elama-ja-ihminen; laji 3 tiede'),
  ('jarjesta:olympiamitalit', 'laji 3 talviurheilu,yleisurheilu; laji 2 kamppailulajit,muu-urheilu; osio 3 talviurheilu,talviolympialaiset'),
  ('jarjesta:f1-voitot', 'osio 5 f1'),
  ('jarjesta:urheiluhetket', 'osio 3 urheiluhistoria'),
  ('jarjesta:koripallomestaruudet', 'laji 5 koripallo; osio 3 koripallo'),
  ('jarjesta:pesapallomestaruudet', 'laji 5 pesapallo'),
  ('jarjesta:jalkapallo-maaottelut', 'laji 3 jalkapallo'),
  ('jarjesta:jalkapallo-maaottelumaalit', 'laji 2.5 jalkapallo'),
  ('jarjesta:jalkapallo-mestaruudet', 'laji 2 jalkapallo'),
  ('mega:sm-liiga-megavisa', 'laji 1.5 jaakiekko; osio 2.5 liigaseurat,liigan-kohokohdat,derbyt'),
  ('mega:valioliiga-megavisa', 'laji 1.5 jalkapallo; osio 5 valioliiga,valioliigan-seurat'),
  ('mega:suomen-kaupungit-mega', 'osio 2.5 @kaupungit'),
  ('mega:tv-ja-suoratoisto-mega', 'osio 2 komedia,draama,rikos,fantasia,reality; laji 1.5 komedia,draama,rikosdraama,scifi,animaatio,tosi-tv,visailu'),
  ('mega:viihdemaailman-megavisa', 'osio 1.5 hollywood,pop-supertahdet'),
  ('mega:maailman-kolkat-mega', 'osio 2 matkakohteet,maapallon-ennatykset'),
  ('kartta:mika-maa', 'osio 4 matkakohteet; osio 2.5 maapallon-ennatykset'),
  ('kartta:mika-maa-euroviisut', 'osio 2.5 @euroviisut; laji 0.5 musiikki'),
  ('kartta:rajanaapurit', 'osio 2.5 matkakohteet,maapallon-ennatykset'),
  ('kartta:kuntaliitos', 'osio 2.5 @kaupungit'),
  ('kartta:kelikamera', 'osio 2 @kaupungit'),
  ('kartta:junankuljettaja', 'osio 1.5 @kaupungit'),
  ('kartta:saaniekka', 'osio 5 saa-ja-ilmasto; osio 4 ilmiot'),
  ('kartta:vaalipiiriketju', 'laji 1.5 politiikka'),
  ('kaksi-totta:euroviisut', 'osio 3 @euroviisut; laji 0.5 musiikki'),
  ('kaksi-totta:joulu', 'osio 3 joulu'),
  ('kaksi-totta:luonto', 'osio 3 elaimet,maastot-vedet,kasvit-sienet'),
  ('kuvavisa:liput', 'osio 3 matkakohteet; osio 2 maapallon-ennatykset'),
  ('kuvavisa:vaakunat', 'osio 3 @kaupungit'),
  ('kuvavisa:elaimet', 'osio 4 elaimet'),
  ('kuvavisa:linnut', 'osio 2.5 elaimet'),
  ('kuvavisa:kasvit', 'osio 5 kasvit-sienet'),
  ('kuvavisa:maalaukset', 'osio 4 taide-design; laji 5 kuvataide'),
  ('kuvavisa:rakennukset', 'osio 3 taide-design; laji 5 arkkitehtuuri'),
  ('kumpi:seura-assat', 'laji 1.5 jaakiekko; paikkakunta 3 pori'),
  ('kumpi:seura-hifk', 'laji 1.5 jaakiekko; paikkakunta 3 helsinki'),
  ('kumpi:seura-hpk', 'laji 1.5 jaakiekko; paikkakunta 3 hameenlinna'),
  ('kumpi:seura-ilves', 'laji 1.5 jaakiekko; paikkakunta 3 tampere'),
  ('kumpi:seura-jokerit', 'laji 1.5 jaakiekko; paikkakunta 3 helsinki'),
  ('kumpi:seura-jukurit', 'laji 1.5 jaakiekko; paikkakunta 3 mikkeli'),
  ('kumpi:seura-jyp', 'laji 1.5 jaakiekko; paikkakunta 3 jyvaskyla'),
  ('kumpi:seura-kalpa', 'laji 1.5 jaakiekko; paikkakunta 3 kuopio'),
  ('kumpi:seura-karpat', 'laji 1.5 jaakiekko; paikkakunta 3 oulu'),
  ('kumpi:seura-kiekko-espoo', 'laji 1.5 jaakiekko; paikkakunta 3 espoo'),
  ('kumpi:seura-kookoo', 'laji 1.5 jaakiekko; paikkakunta 3 kouvola'),
  ('kumpi:seura-lukko', 'laji 1.5 jaakiekko; paikkakunta 3 rauma'),
  ('kumpi:seura-pelicans', 'laji 1.5 jaakiekko; paikkakunta 3 lahti'),
  ('kumpi:seura-saipa', 'laji 1.5 jaakiekko; paikkakunta 3 lappeenranta'),
  ('kumpi:seura-sport', 'laji 1.5 jaakiekko; paikkakunta 3 vaasa'),
  ('kumpi:seura-tappara', 'laji 1.5 jaakiekko; paikkakunta 3 tampere'),
  ('kumpi:seura-tps', 'laji 1.5 jaakiekko; paikkakunta 3 turku')
)
select 'peli', x.peli, split_part(o, ' ', 1), a, split_part(o, ' ', 2)::numeric, 'kasin'
from x, regexp_split_to_table(replace(replace(x.aiheet, '@kaupungit', 'kaupungit-uusimaa,kaupungit-kymenlaakso-etela-karjala,kaupungit-keski-suomi-pohjanmaa,kaupungit-varsinais-suomi-ahvenanmaa,kaupungit-savo-karjala,kaupungit-paakaupunkiseutu,kaupungit-pohjois-pohjanmaa-kainuu-lappi,kaupungit-satakunta-pirkanmaa,kaupungit-hame'),
  '@euroviisut', 'euroviisut-artistit,euroviisut-historia,euroviisut-suomi-umk,euroviisut-suomi,euroviisut-voittajat'), '; ') o,
  regexp_split_to_table(split_part(o, ' ', 3), ',') a;

-- Henkilöhaasteen "Kaksi totta, yksi tarua" (17 henkilöä, lib/henkilohaaste/vaitteet.ts).
insert into public.quiz_aiheet (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, paino, lahde)
select 'peli', 'kaksi-totta:henkilo-' || s.slug, 'henkilo', c.id::text, 5, 'kasin'
from unnest(array['aleksander-barkov','jere-lehtinen','jesse-puljujarvi','marko-anttila','mikael-granlund','mikko-koivu',
  'mikko-rantanen','miro-heiskanen','patrik-laine','saku-koivu','sami-kapanen','sami-vatanen','sebastian-aho','teemu-selanne',
  'teuvo-teravainen','timo-jutila','ville-peltonen']) s (slug)
join public.celebrities c on public.aihe_avain(c.name) = s.slug;

-- ── Käsin tehdyt poikkeukset: kiinnita = aina mukana ensimmäisenä, esta = ei koskaan. ──
create table public.quiz_suositus_poikkeukset (
  quiz_id          uuid not null references public.quizzes (id) on delete cascade,
  ehdotettu_tyyppi text not null check (ehdotettu_tyyppi in ('visa', 'peli')),
  ehdotettu_id     text not null,
  toiminto         text not null check (toiminto in ('kiinnita', 'esta')),
  huomio           text,
  created_at       timestamptz not null default now(),
  primary key (quiz_id, ehdotettu_tyyppi, ehdotettu_id)
);
comment on table public.quiz_suositus_poikkeukset is 'Suositusmoottorin poikkeukset visasivulle. Visan sivulla quiz_id ehdotettua kohdetta ei näytetä (esta) tai se näytetään aina (kiinnita).';
alter table public.quiz_suositus_poikkeukset enable row level security;
revoke all on public.quiz_suositus_poikkeukset from anon, authenticated;

-- Harry Potter: pelillä ei ole omaa lajia, osiota, henkilöä eikä paikkaa.
insert into public.quiz_suositus_poikkeukset (quiz_id, ehdotettu_tyyppi, ehdotettu_id, toiminto, huomio)
select id, 'peli', 'kumpi:harry-potter', 'kiinnita', 'Aiheen oma peli' from public.quizzes
where status = 'published' and lasten_aihe is null and slug like 'harry-potter%';

-- ── Valmiit listat. Sivu lukee vain tämän. sija = lopullinen järjestys vaihtelusäännön jälkeen, pistesija = pisteiden mukaan. ──
create table public.quiz_suositukset (
  quiz_id          uuid not null references public.quizzes (id) on delete cascade,
  ehdotettu_tyyppi text not null check (ehdotettu_tyyppi in ('visa', 'peli')),
  ehdotettu_id     text not null,
  pistesija        smallint,
  sija             smallint,
  pisteet          numeric(6,2) not null,
  -- normaali | tayte (vain yhteinen kokoelma) | eri-laji (pisteet × 0,3, ei koskaan sivulle) | kiinnitetty
  laatu            text not null check (laatu in ('normaali', 'tayte', 'eri-laji', 'kiinnitetty')),
  -- [{"t": aihetyyppi, "a": avain, "n": nimi, "p": pisteet}]
  syyt             jsonb not null default '[]',
  laskettu         timestamptz not null default now(),
  primary key (quiz_id, ehdotettu_tyyppi, ehdotettu_id)
);
create unique index quiz_suositukset_sija_idx on public.quiz_suositukset (quiz_id, ehdotettu_tyyppi, sija) where sija is not null;
comment on table public.quiz_suositukset is 'Visasivun Samasta aiheesta -listat, lasketaan kerran yössä (laske_suositukset). Visoja 12 (näytetään 6), pelejä 4 (näytetään 1–2).';
alter table public.quiz_suositukset enable row level security;
create policy "Suositukset luettavissa" on public.quiz_suositukset for select to anon, authenticated using (true);
revoke all on public.quiz_suositukset from anon, authenticated;
grant select on public.quiz_suositukset to anon, authenticated;

-- Pelien henkilöt ja seurat pelin omasta datasta (johdettu): kohteet, joilla on pelin vertailema tieto.
create or replace function public.laske_pelien_aiheet() returns integer
language plpgsql set search_path = '' as $$
declare n integer;
begin
  delete from public.quiz_aiheet where kohde_tyyppi = 'peli' and lahde = 'johdettu';
  insert into public.quiz_aiheet (kohde_tyyppi, kohde_id, aihe_tyyppi, aihe_avain, paino, lahde)
  with mittari (peli, attr, paino) as (values
    ('jarjesta:presidentit', 'pres_start', 5), ('jarjesta:paaministerit', 'pm_start', 4), ('jarjesta:paaministerit-kesto', 'pm_days', 3.5),
    ('jarjesta:eduskunta-pisimpaan', 'mp_years', 3), ('kumpi:politiikka', 'mp_years', 2.5), ('kumpi:politiikka', 'pm_days', 2.5),
    ('jarjesta:f1-voitot', 'f1_wins', 5), ('kumpi:urheilu', 'f1_wins', 3), ('jarjesta:olympiamitalit', 'oly_medals', 4), ('kumpi:urheilu', 'oly_medals', 3),
    ('jarjesta:jalkapallo-maaottelut', 'fb_caps', 4), ('jarjesta:jalkapallo-maaottelumaalit', 'fb_intl_goals', 3), ('kumpi:jalkapallo', 'fb_caps', 4),
    ('kumpi:suomikiekon-legendat', 'nhl_points', 3), ('kumpi:liiga', 'liiga_points', 2),
    ('jarjesta:jalkapallo-mestaruudet', 'jalkapallo_titles_m', 4), ('kumpi:jalkapallo', 'jalkapallo_titles_m', 3),
    ('jarjesta:koripallomestaruudet', 'koripallo_titles_m', 5), ('kumpi:urheilu', 'koripallo_titles_m', 2), ('kumpi:urheilu', 'lentopallo_titles_m', 4),
    ('jarjesta:pesapallomestaruudet', 'pesapallo_titles_m', 5)
  ), k (peli, tyyppi, avain, paino) as (
    select m.peli, 'henkilo', e.celebrity_id::text, m.paino from mittari m
      join public.fact_attributes a on a.attr_key = m.attr join public.fact_entities e on e.id = a.entity_id where e.celebrity_id is not null
    union all select m.peli, 'seura', e.id::text, m.paino from mittari m
      join public.fact_attributes a on a.attr_key = m.attr join public.fact_entities e on e.id = a.entity_id where e.kind = 'team'
    union all select 'kumpi:seura-' || public.aihe_avain(name), 'seura', id::text, 6 from public.fact_entities where kind = 'team' and group_key = 'liiga'
    union all select 'kumpi:ihmiset', 'henkilo', id::text, 0.3 from public.celebrities where suomalainen and trivia_quiz_id is not null
    union all select 'kumpi:suomi', 'paikkakunta', slug, 1 from public.kaupungit
    union all select 'jarjesta:kaupungit-asukasluku', 'paikkakunta', slug, 0.8 from public.kaupungit
  )
  select 'peli', peli, tyyppi, avain, max(paino), 'johdettu' from k group by 1, 2, 3, 4;
  get diagnostics n = row_count;
  return n;
end $$;

-- ── Juhlan tai kesän läheisyys (Heikki 27.12.2026): päiviä kauden alkuun, 0 = käynnissä. Tasapisteissä ja täytteessä lähin
-- kausi ensin; ympäri vuoden sopivat (null) yli 60 päivän päässä olevien edelle. Päivät ja osiot samat kuin lib/juhlat.ts. ──
create or replace function public.kauden_etaisyys(osiot text[], kausi text, pv date) returns integer
language sql immutable set search_path = '' as $$
  with v as (select extract(year from pv)::int + n y from generate_series(-1, 1) n),
  p1 as (select y, y % 19 a, y / 100 b, y % 100 c from v),
  p2 as (select *, (19 * a + b - b / 4 - (b - (b + 8) / 25 + 1) / 3 + 15) % 30 h from p1),
  p3 as (select *, (32 + 2 * (b % 4) + 2 * (c / 4) - h - c % 4) % 7 l from p2),
  p4 as (select y, h + l - 7 * ((a + 11 * h + 22 * l) / 451) + 114 n from p3),
  p as (select y, make_date(y, n / 31, n % 31 + 1) paasiainen from p4),
  juhla (osio, alku, loppu) as (
    select 'loppiainen', make_date(y, 1, 6), make_date(y, 1, 13) from p
    union all select 'runebergin-paiva', make_date(y, 2, 5), make_date(y, 2, 5) from p
    union all select 'ystavanpaiva', make_date(y, 2, 14), make_date(y, 2, 14) from p
    union all select 'laskiainen', paasiainen - 47, paasiainen - 47 from p
    union all select 'paasiainen', paasiainen, paasiainen + 1 from p
    union all select 'vappu', make_date(y, 5, 1), make_date(y, 5, 1) from p
    union all select 'aitienpaiva', d, d from (select make_date(y, 5, 8) + (7 - extract(isodow from make_date(y, 5, 8))::int) d from p) x
    union all select 'halloween', make_date(y, 10, 31), make_date(y, 10, 31) from p
    union all select 'pyhainpaiva', d, d from (select make_date(y, 10, 31) + (13 - extract(isodow from make_date(y, 10, 31))::int) % 7 d from p) x
    union all select 'isanpaiva', d, d from (select make_date(y, 11, 8) + (7 - extract(isodow from make_date(y, 11, 8))::int) d from p) x
    union all select 'kiitospaiva', d, d from (select make_date(y, 11, 22) + (11 - extract(isodow from make_date(y, 11, 22))::int) % 7 d from p) x
    union all select 'itsenaisyyspaiva', make_date(y, 12, 6), make_date(y, 12, 6) from p
    union all select 'lucia', make_date(y, 12, 13), make_date(y, 12, 13) from p
    union all select 'joulu', make_date(y, 12, 24), make_date(y, 12, 26) from p
    union all select 'uusivuosi', make_date(y, 12, 31), make_date(y + 1, 1, 1) from p
    union all select 'kesa', make_date(y, 5, 1), make_date(y, 8, 31) from p
  )
  select min(greatest(alku - pv, 0)) from juhla where loppu >= pv and (osio = any (osiot) or osio = kausi)
$$;

-- ── Pisteytys ja vaihtelusääntö ──
create or replace function public.laske_suositukset() returns integer
language plpgsql set search_path = '' set enable_nestloop = 'off' as $$
/* enable_nestloop pois: väliaikaistauluilla on vajaat tilastot, ja sisäkkäiset silmukat veisivät minuutteja. */
declare
  n_visat numeric;
  v record; i int; vaihe int; raja int; n integer; l text; s text;
  valitut text[]; pelilajit text[]; lajit jsonb; alat jsonb;
begin
  perform public.laske_johdetut_aiheet();
  perform public.laske_pelien_aiheet();

  drop table if exists pg_temp.s_aihe, pg_temp.s_yl, pg_temp.s_pari, pg_temp.s_sija;
  create temp table s_aihe on commit drop as
    select kohde_tyyppi kt, kohde_id kid, aihe_tyyppi t, aihe_avain a, max(paino) p from public.quiz_aiheet group by 1, 2, 3, 4;
  analyze pg_temp.s_aihe;
  select count(distinct kid) into n_visat from pg_temp.s_aihe where kt = 'visa';
  /* Yleisyys lasketaan visoista, jotta pelien lisääminen ei muuta visojen keskinäisiä pisteitä. */
  create temp table s_yl on commit drop as
    select t, a, ln(n_visat / greatest(1, count(*) filter (where kt = 'visa'))) ln from pg_temp.s_aihe group by 1, 2;
  analyze pg_temp.s_yl;

  create temp table s_pari on commit drop as
  with esto as (
    select x.quiz_id::text lahto, x.ehdotettu_tyyppi kt, x.ehdotettu_id kid from public.quiz_suositus_poikkeukset x where toiminto = 'esta'
    union select c.trivia_quiz_id::text, 'visa', r.quiz_id::text from public.celebrity_related_quizzes r join public.celebrities c on c.id = r.celebrity_id where r.reason = 'estetty'
    union select r.quiz_id::text, 'visa', c.trivia_quiz_id::text from public.celebrity_related_quizzes r join public.celebrities c on c.id = r.celebrity_id where r.reason = 'estetty'
  ), kiinni as (
    select quiz_id::text lahto, ehdotettu_tyyppi kt, ehdotettu_id kid, created_at from public.quiz_suositus_poikkeukset where toiminto = 'kiinnita'
  ), summa as (
    select l.kid lahto, k.kt, k.kid, sum(least(l.p, k.p) * y.ln) pisteet,
      bool_and(l.t = 'kokoelma') vain_kokoelma, bool_and(l.t in ('kokoelma', 'paikkakunta')) vain_paikka,
      bool_or(l.t in ('henkilo', 'seura')) tuttu, array_agg(l.a) filter (where l.t = 'paikkakunta') paikat,
      bool_or(l.t in ('paikkakunta', 'henkilo', 'seura', 'osio')) kulma,
      bool_or(l.t in ('laji', 'paikkakunta', 'henkilo', 'seura', 'osio')) pelille
    from pg_temp.s_aihe l join pg_temp.s_aihe k on k.t = l.t and k.a = l.a and not (k.kt = 'visa' and k.kid = l.kid)
    join pg_temp.s_yl y on y.t = l.t and y.a = l.a
    where l.kt = 'visa' group by 1, 2, 3
  ), kaikki as (
    /* Kiinnitetyt mukaan, vaikka yhteistä aihetta ei olisi. */
    select coalesce(s.lahto, p.lahto) lahto, coalesce(s.kt, p.kt) kt, coalesce(s.kid, p.kid) kid, coalesce(s.pisteet, 0) pisteet,
      coalesce(s.vain_kokoelma, false) vain_kokoelma, coalesce(s.vain_paikka, false) vain_paikka, coalesce(s.tuttu, false) tuttu, s.paikat, coalesce(s.kulma, true) kulma, coalesce(s.pelille, true) pelille,
      p.lahto is not null kiinni, p.created_at
    from summa s full join kiinni p on p.lahto = s.lahto and p.kt = s.kt and p.kid = s.kid
  ), lajilista as (select kt, kid, array_agg(a) lajit from pg_temp.s_aihe where t = 'laji' group by 1, 2),
  kausi as (select q.id::text kid, public.kauden_etaisyys(q.section_tags, q.kausi, (now() at time zone 'Europe/Helsinki')::date) pv from public.quizzes q
    where q.status = 'published' and (q.collection = 'juhlat' or q.kausi = 'kesa')),
  alalista as (select kt, kid, min(a) ala from pg_temp.s_aihe where t = 'alakokoelma' group by 1, 2),
  /* Kilpailijasääntö (Heikki 27.12.2026): visa, jolla on oma seura (paino 5 tai yli), ei saa ehdotuksiin toisen seuran visaa eikä
     peliä eikä henkilöä, joka on pelannut samassa sarjassa muttei tässä seurassa. Oman seuran derby ja omat pelaajat käyvät. */
  seurat as (
    select a.kt, a.kid, array_agg(a.a) filter (where a.p >= 5) omat, array_agg(a.a) kaikki, array_agg(e.group_key) sarjat,
      array_agg(e.group_key) filter (where a.p >= 5) omat_sarjat
    from pg_temp.s_aihe a join public.fact_entities e on e.id::text = a.a where a.t = 'seura' group by 1, 2
  ), seuravisa as (
    /* Myös seurat, joita ei ole tietomallissa (Mestis, TUTO; pallopeleissä seuran tunnistaa kotipaikasta). */
    select q.id::text kid from public.quizzes q where q.collection = 'urheilu' and (q.section_tags && array['liigaseurat', 'mestis', 'valioliigan-seurat', 'suurseurat', 'derbyt']
      or q.section_tags && array['koripallo', 'lentopallo', 'salibandy', 'jaapallo'] and q.paikkakunnat is not null)
  ), urheilu as (
    select q.id::text kid from public.quizzes q where q.collection = 'urheilu'
    union select kid from pg_temp.s_aihe where kt = 'visa' and t = 'henkiloryhma' and a = 'urheilijat'
  ), usea_seura as (
    /* Paikkakunnat, joilla on samassa lajissa useampi seuravisa (Tampere, Helsinki, Turku). */
    select laji, array_agg(paikka) paikat from (
      select lj.a laji, pk.a paikka from seuravisa sv join public.quizzes q on q.id::text = sv.kid and not 'derbyt' = any (q.section_tags)
      join pg_temp.s_aihe lj on lj.kt = 'visa' and lj.kid = sv.kid and lj.t = 'laji' join pg_temp.s_aihe pk on pk.kt = 'visa' and pk.kid = sv.kid and pk.t = 'paikkakunta'
      group by 1, 2 having count(*) > 1) x group by 1
  ),
  pisteytetty as (
    select s.lahto, s.kt, s.kid, s.vain_kokoelma, s.kulma, s.kiinni, s.created_at, kl.lajit[1] laji, ala.ala,
      coalesce(not (ll.lajit && kl.lajit), false) eri_laji,
      s.pisteet * case when not (ll.lajit && kl.lajit) then 0.3 else 1 end pisteet,
      coalesce(su.selaimia_90pv, 0) suosio, coalesce(la.pisteet, 0) laatu,
      case when ke.pv is null then 61 when ke.pv <= 60 then ke.pv else 100 + ke.pv end kausi
    from kaikki s
    left join public.quizzes q on s.kt = 'visa' and q.id::text = s.kid
    left join lajilista ll on ll.kt = 'visa' and ll.kid = s.lahto
    left join lajilista kl on kl.kt = s.kt and kl.kid = s.kid
    left join alalista ala on ala.kt = s.kt and ala.kid = s.kid
    left join public.quiz_suosio su on su.quiz_id = q.id
    left join public.quiz_laatu la on la.quiz_id = q.id
    left join kausi ke on s.kt = 'visa' and ke.kid = s.kid
    left join seurat sl on sl.kt = 'visa' and sl.kid = s.lahto
    left join seurat sk on sk.kt = s.kt and sk.kid = s.kid
    left join seuravisa sv on s.kt = 'visa' and sv.kid = s.kid
    left join urheilu ur on ur.kid = s.lahto
    left join usea_seura us on us.laji = kl.lajit[1]
    left join esto on esto.lahto = s.lahto and esto.kt = s.kt and esto.kid = s.kid
    where s.kiinni or esto.lahto is null
      and (s.kt = 'peli' and s.pelille or s.kt = 'visa' and q.game_mode is distinct from 'mega')
      and (sl.omat is null or coalesce(sk.kaikki && sl.omat, false)
        or not (sv.kid is not null or sk.omat is not null and (s.kt = 'visa' or s.kid like 'kumpi:seura-%') or s.kt = 'visa' and coalesce(sk.sarjat && sl.omat_sarjat, false)))
      /* Urheilija, jonka seuraa ei tiedetä, ei nouse seuravisaan pelkän lajin ja paikkakunnan takia, jos paikkakunnalla on useampi
         seura: hän voi olla kilpailijan pelaaja (Jyrki Lumme ja Tappara, Heikki 27.12.2026). */
      and not (sl.omat is not null and s.kt = 'visa' and q.collection = 'tunnetut-henkilot' and sk.kaikki is null and not s.tuttu and coalesce(s.paikat && us.paikat, false))
      /* Seuravisa ei nouse muun kuin urheiluvisan ehdotukseksi pelkän paikkakunnan perusteella. Poikkeus: kaupunkivisa saa ehdottaa
         oman kaupunkinsa seuroja ja derbyä (Heikki 27.12.2026). */
      and not (sv.kid is not null and ur.kid is null and s.vain_paikka and not exists (select 1 from public.quizzes kv where kv.id::text = s.lahto and kv.category = 'kaupungit'))
      /* Seuran oma Kumpi? vaatii saman seuran tai jääkiekon, yhteinen paikkakunta ei riitä (Heikki 27.12.2026). */
      and (s.kid not like 'kumpi:seura-%' or coalesce(sk.kaikki && sl.kaikki, false) or coalesce('jaakiekko' = any (ll.lajit), false))
  ), jarjestys as (
    select *, row_number() over (partition by lahto, kt order by vain_kokoelma, case when vain_kokoelma then kausi end, pisteet desc, kausi, suosio desc, laatu desc, kid) pistesija from pisteytetty
  )
  select * from jarjestys where pistesija <= 150 or kiinni;
  analyze pg_temp.s_pari;
  create temp table s_sija (lahto text, kt text, kid text, sija int) on commit drop;

  for v in
    select lahto, kt,
      coalesce(array_agg(kid order by created_at, kid) filter (where kiinni), '{}') kiinnitetyt,
      coalesce(array_agg(kid order by pistesija) filter (where not kiinni and not eri_laji and not vain_kokoelma), '{}') kid,
      array_agg(laji order by pistesija) filter (where not kiinni and not eri_laji and not vain_kokoelma) laji,
      array_agg(ala order by pistesija) filter (where not kiinni and not eri_laji and not vain_kokoelma) ala,
      array_agg(kulma order by pistesija) filter (where not kiinni and not eri_laji and not vain_kokoelma) kulma,
      coalesce(array_agg(kid order by pistesija) filter (where not kiinni and not eri_laji and vain_kokoelma), '{}') tayte
    from pg_temp.s_pari group by lahto, kt
  loop
    valitut := v.kiinnitetyt;
    if v.kt = 'visa' then
      /* Kaksi kierrosta: kuusi näytettävää ja kuusi varalle (pelatut suodatetaan selaimessa). Vaihtelusääntö alkaa alusta varalla.
         vaihe 1: enintään kolme samasta alakokoelmasta ja lajista; saman lajin yli kolmas kelpaa vain eri kulmasta
                  (sama paikkakunta, henkilö, seura tai osio).
         vaihe 2: täyttö pisteiden mukaan. */
      foreach raja in array array[6, 12] loop
        lajit := '{}'; alat := '{}';
        for vaihe in 1..2 loop
          for i in 1..cardinality(v.kid) loop
            exit when cardinality(valitut) >= raja;
            continue when v.kid[i] = any (valitut);
            l := v.laji[i]; s := v.ala[i];
            if vaihe = 1 then
              continue when s is not null and coalesce((alat ->> s)::int, 0) >= 3;
              continue when l is not null and coalesce((lajit ->> l)::int, 0) >= 3 and not v.kulma[i];
            end if;
            valitut := valitut || v.kid[i];
            if s is not null then alat := jsonb_set(alat, array[s], to_jsonb(coalesce((alat ->> s)::int, 0) + 1)); end if;
            if l is not null then lajit := jsonb_set(lajit, array[l], to_jsonb(coalesce((lajit ->> l)::int, 0) + 1)); end if;
          end loop;
        end loop;
      end loop;
      /* Alaraja: pelkkä yhteinen kokoelma kelpaa vain, kun muuta ei ole. */
      if cardinality(valitut) = 0 then valitut := v.tayte[1:12]; end if;
    else
      /* Pelit: paras ensin, seuraavat mieluummin eri pelimuodoista. Neljä, koska kausipeli voi olla piilossa. */
      select coalesce(array_agg(split_part(x, ':', 1)), '{}') into pelilajit from unnest(valitut) x;
      for vaihe in 1..2 loop
        for i in 1..cardinality(v.kid) loop
          exit when cardinality(valitut) >= 4;
          continue when v.kid[i] = any (valitut) or vaihe = 1 and split_part(v.kid[i], ':', 1) = any (pelilajit);
          valitut := valitut || v.kid[i]; pelilajit := pelilajit || split_part(v.kid[i], ':', 1);
        end loop;
      end loop;
    end if;
    insert into pg_temp.s_sija select v.lahto, v.kt, x.kid, x.n from unnest(valitut) with ordinality x (kid, n);
  end loop;
  analyze pg_temp.s_sija;

  delete from public.quiz_suositukset where true;
  insert into public.quiz_suositukset (quiz_id, ehdotettu_tyyppi, ehdotettu_id, pistesija, sija, pisteet, laatu, syyt)
  with nimet as (
    select 'henkilo' t, id::text a, name n from public.celebrities union all select 'seura', id::text, name from public.fact_entities where kind = 'team'
  ), rivit as (
    select p.*, j.sija from pg_temp.s_pari p left join pg_temp.s_sija j on j.lahto = p.lahto and j.kt = p.kt and j.kid = p.kid
    where j.sija is not null or p.pistesija <= case p.kt when 'visa' then 20 else 8 end
  ), syyt as (
    select r.lahto, r.kt, r.kid, jsonb_agg(jsonb_build_object('t', a.t, 'a', a.a, 'n', coalesce(nm.n, a.a), 'p', round(least(a.p, b.p) * y.ln, 1))
      order by least(a.p, b.p) * y.ln desc) syyt
    from rivit r join pg_temp.s_aihe a on a.kt = 'visa' and a.kid = r.lahto
    join pg_temp.s_aihe b on b.kt = r.kt and b.kid = r.kid and b.t = a.t and b.a = a.a
    join pg_temp.s_yl y on y.t = a.t and y.a = a.a
    left join nimet nm on nm.t = a.t and nm.a = a.a
    group by 1, 2, 3
  )
  select r.lahto::uuid, r.kt, r.kid, r.pistesija, r.sija, round(r.pisteet, 2),
    case when r.kiinni then 'kiinnitetty' when r.eri_laji then 'eri-laji' when r.vain_kokoelma then 'tayte' else 'normaali' end, coalesce(x.syyt, '[]')
  from rivit r left join syyt x on x.lahto = r.lahto and x.kt = r.kt and x.kid = r.kid;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.laske_pelien_aiheet(), public.laske_suositukset(), public.kauden_etaisyys(text[], text, date) from public, anon, authenticated;
grant execute on function public.laske_pelien_aiheet(), public.laske_suositukset() to service_role;

-- Yöajo klo 1.40 UTC: quiz_suosio päivittyy klo 1.20.
select cron.schedule('visojen-suositukset', '40 1 * * *', 'select public.laske_suositukset()');
