// TIETONIEKKA 2.0 — pelinäkymän server-loader (pelikuori 2026 prod, 28.–29.8.2026)
// Lataa visan + kysymykset + ristiinnostot ja antaa pelin clientille (GameClient).
// Mekaniikka on identtinen tuotannon Klassisen kanssa (pisteet, putki,
// Oljenkorsi, quiz_plays). Haastelinkki (Heikki 3a, 28.8.2026) = visan oma
// polku; kuvavisoissa pelattu kuvasarja kulkee ?ids=-parametrissa, jotta
// kaveri saa täsmälleen saman sarjan.

import { pieniKuva } from "@/lib/pieniKuva";
import { KAISTAN_Y, kaistakuva } from "@/lib/visa3/kuva";
import { haeSuosituslista } from "@/lib/suositukset/lista";
import { haeSamasta } from "@/lib/visa3/samasta";
import { lajiAvaimella, visanLaji } from "@/lib/seuraavaksi/urheilu";
import { oljenkorsiMaara } from "@/lib/oljenkorret";
import { JsonLd, breadcrumbLd, abs } from "@/lib/jsonLd";
import { korttinimi } from "@/lib/korttinimi";
import { jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { visanKoukku, megaKoukku } from "@/lib/koukku";
import { haeRistiinnostot, type RelatedRow } from "@/lib/related";
import { henkiloHref, henkiloSlug } from "@/lib/henkiloSlug";
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";

/** "Formulakuljettaja" → "formulakuljettaja"; "ABBA-laulaja" ennallaan (toinen kirjain iso). */
const pieniAlkukirjain = (s: string) => (/^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLocaleLowerCase("fi") + s.slice(1) : s);
import { visaHref } from "@/lib/visaHref";
import { getSupabase } from "@/lib/supabase";
import { getKuvavisat, getKuvavisatByIds } from "@/lib/queries";
import { TASOT, MAANOSAT, KATEGORIAT, variaationNimi, alueRajaus, poolinHarhauttimet, getViikkovisa, getViikkoKollaasi, levynSavy, VIIKKOVISA_KUVIA, kuvavisanKansi, kuvavisanNimi } from "@/lib/kuvavisat2026";
import { viikkoInfo, viikkoNimi, viikkoAvaimesta, VIIKKO_AKSENTTI } from "@/lib/viikkovisa";
import { haeHaaste } from "@/lib/haaste";
import { kulttuuriImg } from "@/lib/kulttuuri";
import { luontoImg } from "@/lib/luonto";
import { urheiluImg } from "@/lib/urheilu";
import { maantietoImg } from "@/lib/maantieto";
import { KAUPUNGIT } from "@/lib/kaupungit";
import { tulosPakettiLinkki } from "@/lib/visapaketit";
import { visanKoti, COLLECTION_LABEL } from "@/lib/visanKokoelma";
import { type Learn } from "@/lib/learn";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { kuvanSrcSet } from "@/lib/kuvaVariantit";
import { megaDuration, megaMaarat, maaraTekstiin } from "@/lib/megavisat";
import { seuraavatPelit } from "@/lib/pelimuodot";
import GameClient, { type GameQuiz } from "./GameClient";
import LastenPeli from "./lapset/LastenPeli";
import { LAPSET2, LAPSET_SIVU, haeLastenHaasteet, haeLastenVisa, haeMuutLastenVisat, lapsetNakyvissa } from "@/lib/lapset/data";
import { lastenJakonimi } from "@/lib/lapset/jako";
import "../lapset.css";
import { heroFokus, heroMode } from "@/lib/herotila";
import { haePaikkakunnanMuutVisat } from "@/lib/kaupunkisivu";
import { haeSeuraavat } from "@/lib/seuraavaksi/hae";
import { haeSuositukset } from "@/lib/seuraavaksi/pilotit";
import { PILOTTI, onPilotissa } from "@/lib/henkilohaaste/vaitteet";
import { visanKumpi } from "@/lib/kumpi/visanKumpi";
import { joulupelit, onJouluvisa } from "@/lib/joulupelit";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { visanHakuotsikko } from "@/lib/hakuotsikko";
import { luonnosAsiakas, luonnosSallittu } from "@/lib/kokoelmat/luonnokset";

export const dynamic = "force-dynamic";

/** Fisher–Yates. Palauttaa uuden taulukon — kutsutaan vain palvelimella (ks. K2). */
function sekoita<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* SEO 25.10.2026 (Search Console): /peli?visa=, ?quiz_id=, ?mega= ym. keräsivät näyttöjä
   kanonisen /visa/<slug>:n ohi. Middleware merkitsee jokaisen parametrillisen pelipyynnön
   sisäisellä ?_noindex=1:llä → noindex, follow (canonical ennallaan). /visa/[slug]- ja
   /kuvavisa/[kortisto]-kääreet kutsuvat tätä ilman merkkiä, joten ne pysyvät indeksoitavina. */
type MetaArgs = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ searchParams }: MetaArgs): Promise<Metadata> {
  const p = await searchParams;
  const meta = await pelinMetadata(p);
  if (p._noindex !== "1") return meta;
  const noindex = { index: false, follow: true };
  return { ...meta, robots: meta.robots ?? { ...noindex, googleBot: noindex } };
}

/* ── Sivukohtainen title/description (QA-006, 29.8.2026): aiemmin kaikki
   371 pelisivua perivät layoutin "esikatselu"-otsikon. ── */
async function pelinMetadata(p: Record<string, string | string[] | undefined>): Promise<Metadata> {
  const sb = getSupabase();
  const str = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : null);
  const kuvavisa = str("kuvavisa"), mega = str("mega"), slug = str("visa"), quizId = str("quiz_id");
  const viikkovisa = str("viikkovisa") === "1";
  const suffix = " | Tietoniekka";
  /* Heikin havainto 17.9.2026: juurilayoutin openGraph.title on kaikilla
     sivuilla "Tietoniekka — testaa tietosi", ja koska tämä generateMetadata
     asetti vain titlen ja descriptionin, JOKAINEN jaettu visalinkki näytti
     WhatsAppissa ja Facebookissa saman otsikon. Jakaminen on kasvun pääkanava,
     joten og ja twitter asetetaan nyt jokaisessa haarassa erikseen. */
  /* SEO-erä A2 (2.10.2026): jakokuva (/og/…) ja og:url jokaisessa haarassa — ilman niitä
     lapsen openGraph korvasi juuren kuvan ja jaetuista linkeistä puuttui kuva kokonaan. */
  const og = ({ title, description }: { title: string; description: string }, image: string, url: string): Metadata => ({
    openGraph: {
      type: "website", locale: "fi_FI", siteName: "Tietoniekka", title, description, url,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  });
  /* Tulosvariantti (?tulos=8-10, jaettu tulos): jakokuvaan iso pistemäärä. */
  const tulosRaw = str("tulos");
  const tulos = tulosRaw && /^\d{1,2}-\d{1,2}$/.test(tulosRaw) ? tulosRaw : null;
  if (viikkovisa) {
    const vv = await getViikkovisa();
    /* Kierros 4: "Viikkovisa 38 · Kuvat" — sama nimi kuin sivulla ja jaossa. */
    const t = vv ? viikkoNimi(vv.viikko) : "Viikkovisa";
    const d = `${VIIKKOVISA_KUVIA} kuvaa, yksi yritys. Liput, vaakunat, linnut, eläimet, maalaukset, rakennukset, henkilöt sekä kasvit ja puut. Sama visa kaikille koko viikon.`;
    return {
      title: `${t} – tunnista kuvasta${suffix}`,
      description: d,
      ...og(esikatselu({ nimi: t, muoto: "kuvavisa", n: VIIKKOVISA_KUVIA }), "/og/kuvavisa/viikko", "/kuvavisa/viikko"),
      /* Sarja vaihtuu maanantaisin, joten kanoninen osoite on parametriton (A6: /kuvavisa/viikko). */
      alternates: { canonical: "/kuvavisa/viikko" },
    };
  }
  if (kuvavisa) {
    /* T4: variaatio näkyy otsikossa samalla nimellä kuin kokoelmasivun linkissä. */
    const taso = str("taso");
    const maanosa = str("maanosa");
    /* Viikkovisan haaste: taso = viikkoavain → "Viikkovisa 38 · Kuvat" */
    const vari = alueRajaus(kuvavisa, str("alue"), taso)?.otsikko ?? variaationNimi(kuvavisa, taso, maanosa);
    const t = vari ?? KUVAVISA_TITLES[kuvavisa] ?? "Kuvavisa";
    const kuvaDesc = KUVAVISA_DESC[kuvavisa] ?? "Yksi kuva, neljä vaihtoehtoa. Pelaa ilmainen kuvavisa Tietoniekassa.";
    return {
      title: `${t} – tunnista kuvasta${suffix}`,
      description: kuvaDesc,
      /* og:url = jaettu osoite: haasteen ?ids= (sama kuvasarja kaverille) ja variaatio mukana. */
      ...og(esikatselu({ nimi: vari ?? kuvavisanNimi(kuvavisa), muoto: "kuvavisa", n: 10 }), `/og/kuvavisa/${encodeURIComponent(kuvavisa)}`, jakoOsoite(`/kuvavisa/${encodeURIComponent(kuvavisa)}`, p, ["taso", "maanosa", "alue", "ids"])),
      /* T6: kanoninen osoite on kortiston perusvisa — variaatiot eivät kilpaile
         samasta hakutuloksesta keskenään. SEO-erä A6: polkumuoto /kuvavisa/<kortisto>. */
      alternates: { canonical: `/kuvavisa/${encodeURIComponent(kuvavisa)}` },
    };
  }
  if (!sb) return {};
  if (mega) {
    const { data } = await sb.from("quizzes").select("id, title, display_title, teaser").eq("slug", mega).maybeSingle<{ id: string; title: string; display_title: string | null; teaser: string | null }>();
    if (!data) return { title: `Visaa ei löytynyt${suffix}` };
    const megaNimi = data.display_title ?? data.title;
    // Kuvauksen kysymysmäärä datasta (pelattavat, ks. megaMaarat), ei kannan tekstistä.
    const pelattavat = data.teaser ? (await megaMaarat(sb, [data.id])).get(data.id) : undefined;
    const megaDesc = data.teaser ? (pelattavat ? maaraTekstiin(data.teaser, pelattavat) : data.teaser) : "Megavisa: yksi istunto ilman taukoja. Pelaa ilmaiseksi Tietoniekassa.";
    const megaUrl = `/peli?mega=${encodeURIComponent(mega)}`;
    /* Esikatselukortti (v4 §4): "{nimi} – 50 kysymyksen visa", koukku megan omista kysymyksistä. Jaettu tulos
       (&tulos=n-total) pysyy og:url:ssa, jotta Facebook ei vaihda kaverin linkkiä; kortti on sama. */
    const megaTulos = jaettuTulos(tulosRaw);
    const koukku = await megaKoukku(data.id);
    return {
      title: `${megaNimi}${suffix}`, description: megaDesc,
      ...og(esikatselu({ nimi: korttinimi({ korttinimi: null, title: megaNimi }), muoto: "megavisa", n: pelattavat, koukku: koukku?.kysymys }), `/og/mega/${encodeURIComponent(mega)}`, megaTulos ? `${megaUrl}&tulos=${tulosRaw}` : megaUrl),
      alternates: { canonical: megaUrl },
    };
  }
  if (slug || quizId) {
    /* Lasten visa: otsikko datasta ("… lapsille / pienille"), luonnos (vain preview) ei indeksoidu. */
    const lasten = await haeLastenVisa({ slug, quizId });
    if (lasten) {
      const kuvaus = lasten.kuvaus ?? `${lasten.otsikko} – tietovisa lapsille Tietoniekassa.`;
      return {
        title: { absolute: visanHakuotsikko({ nimi: lasten.otsikko, kysymyksia: lasten.kysymykset.length }) }, description: kuvaus,
        /* Jakokortti (Heikki 18.12.2026): sama koukkukortti kuin aikuisten visoissa, kuvana lasten visan kansikuva (/og/visa).
           Juontajan lukuääni ei estä koukkua (lapset: true). Jaettu tulos pysyy og:url:ssa, kortti on sama (ei tulosleimaa). */
        ...og(esikatselu({ nimi: lastenJakonimi(lasten.otsikko), muoto: "tietovisa", n: lasten.kysymykset.length, koukku: (await visanKoukku(lasten.id, { lapset: true })).koukku?.kysymys }), `/og/visa/${encodeURIComponent(lasten.slug)}`, jaettuTulos(tulos) && lasten.ika === "8-12" ? `/visa/${lasten.slug}?tulos=${tulos}` : `/visa/${lasten.slug}`),
        alternates: { canonical: `/visa/${lasten.slug}` },
        ...(lasten.julkaistu ? {} : { robots: { index: false, follow: false } }),
      };
    }
    type MetaRivi = { id: string; title: string; display_title: string | null; teaser: string | null; description: string | null; slug: string | null; seo_title: string | null; seo_description: string | null; collection: string | null; korttinimi: string | null; section_tags?: string[] | null };
    const META_KENTAT = "id, title, display_title, teaser, description, slug, seo_title, seo_description, collection, korttinimi, section_tags";
    let q = sb.from("quizzes").select(META_KENTAT).eq("status", "published");
    q = quizId ? q.eq("id", quizId) : q.eq("slug", slug!);
    const { data } = await q.maybeSingle<MetaRivi>();
    /* Esikatselun luonnosvisa (lib/kokoelmat/luonnokset.ts): otsikko näkyviin, ei indeksointia. */
    const luonnos = !data ? luonnosAsiakas() : null;
    if (luonnos) {
      let lq = luonnos.from("quizzes").select(META_KENTAT).eq("status", "draft");
      lq = quizId ? lq.eq("id", quizId) : lq.eq("slug", slug!);
      const { data: l } = await lq.maybeSingle<MetaRivi>();
      if (l && luonnosSallittu(l.section_tags)) {
        return { title: `${l.display_title ?? l.title} (luonnos)${suffix}`, robots: { index: false, follow: false } };
      }
    }
    if (!data) return { title: `Visaa ei löytynyt${suffix}` };
    const name = data.display_title ?? data.title;
    /* Kanoninen osoite on /visa/<slug> (julkaisu 31.8.2026) — myös silloin kun
       sivulle tultiin ?quiz_id=-parametrilla. metadataBase tulee juurilayoutista. */
    /* Henkilövisa (brief 11.12.2026, yksi sivu henkilöä kohden): kanoninen osoite on henkilösivu, jonne parametriton
       /visa/<slug> ohjaa. Jaetun tuloksen og:url pysyy tuloslinkkinä. */
    const henkiloPolku = (await haeHenkiloVisat()).get(data.id) ?? null;
    const canonical = henkiloPolku ? { alternates: { canonical: henkiloPolku } } : data.slug ? { alternates: { canonical: `/visa/${data.slug}` } } : {};
    /* SEO-pikakorjaus (1.9.2026): teaser on täytetty vain 29 %:lle visoista,
       description sen sijaan 97 %:lle (ks. claude/SEO_PIKATARKISTUS_2026_09_01.md
       kohta 2) — käytetään description-kenttää fallbackina ennen geneeristä
       lausetta, jotta hakutuloksen kuvaus on oikea lähes kaikilla visoilla. */
    const visaDesc = data.seo_description ?? data.teaser ?? data.description ?? `${name} – ilmainen tietovisa Tietoniekassa.`;
    /* Hakuotsikko: "{Aihe}-tietovisa – {alaotsikko} | Tietoniekka" tai seo_title (lib/hakuotsikko.ts, SEO-brief
       13.11.2026). Korvaa 23.9. henkilövisojen "Nimi – tietovisa: kuinka hyvin tunnet?" -säännön. Vain <title>:
       sivun näkyvä otsikko ja jakokortin og-otsikko pysyvät ennallaan. Määrä lasketaan alempana (visanKoukku). */
    const visaPolku = data.slug ? `/visa/${data.slug}` : `/peli?quiz_id=${quizId}`;
    /* Esikatselukortti (Jakotekstit v4 §4, vaihe 2): "{korttinimi} – tietovisa", kuvaus = koukku + "Kymmenen kysymystä.",
       kuva = koukkukortti. Sama kortti tulos- ja pelilinkille: tulos on viestissä, ei kortissa. og:url = jaettu
       tuloslinkki (ei canonical), jotta Facebook ei vie kaveria parametrittomaan osoitteeseen. Vanhojen linkkien &k=
       ohitetaan: koukku valitaan palvelimella. */
    const jaettu = jaettuTulos(tulos);
    const { koukku, maara } = await visanKoukku(data.id);
    const ogKuva = data.slug ? `/og/visa/${encodeURIComponent(data.slug)}` : "/og-image.png";
    const kortti = esikatselu({ nimi: korttinimi({ korttinimi: data.korttinimi, title: name }), muoto: "tietovisa", n: maara || undefined, koukku: koukku?.kysymys });
    const hakuOtsikko = visanHakuotsikko({ nimi: name, seoTitle: data.seo_title, kysymyksia: maara });
    return { title: { absolute: hakuOtsikko }, description: visaDesc, ...og(kortti, ogKuva, jaettu ? `${visaPolku}?tulos=${tulos}` : henkiloPolku ?? visaPolku), ...canonical };
  }
  return { title: `Visaa ei löytynyt${suffix}` };
}

/* T6 (UX-korjaus 17.9.2026): henkilot ja rakennukset puuttuivat → metadata näytti
   niille geneerisen "Kuvavisa – tunnista kuvasta". Kaupungit lisätty samalla. */
const KUVAVISA_TITLES: Record<string, string> = {
  liput: "Lippuvisa", vaakunat: "Vaakunavisa", vaakuna: "Vaakunavisa", linnut: "Lintuvisa",
  elaimet: "Eläinvisa", kasvit: "Kasvivisa", maalaukset: "Maalausvisa",
  henkilot: "Henkilövisa", rakennukset: "Rakennusvisa", kaupungit: "Kaupunkivisa",
  viikko: "Viikkovisa",
};

/* T6: kortistokohtainen meta description — aiemmin kaikilla kuvavisoilla oli sama
   lause, joten hakutuloksissa kymmenen visaa näytti identtisiltä. */
const KUVAVISA_DESC: Record<string, string> = {
  liput: "Tunnista maailman valtioiden liput. Ilmainen kuvavisa Tietoniekassa — ei kirjautumista.",
  vaakunat: "Tunnista maakuntien, kaupunkien ja kuntien vaakunat. Ilmainen kuvavisa Tietoniekassa.",
  linnut: "Tunnista Suomen linnut kuvasta. Ilmainen kuvavisa Tietoniekassa — ei kirjautumista.",
  elaimet: "Tunnista eläinlajit lähikuvasta. Ilmainen kuvavisa Tietoniekassa — ei kirjautumista.",
  kasvit: "Tunnista Suomen kasvit ja puut kuvasta. Ilmainen kuvavisa Tietoniekassa.",
  maalaukset: "Tunnista klassikkomaalaukset ja niiden tekijät. Ilmainen kuvavisa Tietoniekassa.",
  henkilot: "Tunnista tunnetut henkilöt kuvasta. Ilmainen kuvavisa Tietoniekassa.",
  rakennukset: "Tunnista maailman rakennukset kuvasta. Ilmainen kuvavisa Tietoniekassa.",
  kaupungit: "Tunnista kaupungit yhdestä näkymästä. Ilmainen kuvavisa Tietoniekassa.",
  viikko: "Kuvasarja kaikista kortistoista: liput, vaakunat, linnut, eläimet ja muut. Ilmainen kuvavisa Tietoniekassa — ei kirjautumista.",
};

/* Urheilussa peli perii joukkueen värin (CD: "urheilu joukkueväri") */
const TEAM_COLORS: Array<[RegExp, string]> = [
  [/arsenal/i, "#EF0107"], [/liverpool/i, "#C8102E"], [/belgian/i, "#E30613"],
  [/brasilia/i, "#FFDC02"], [/englannin/i, "#8FAEE0"], [/espanjan/i, "#C60B1E"],
  [/argentiinan/i, "#75AADB"], [/norjan/i, "#BA0C2F"], [/portugali/i, "#DA291C"],
  [/ranskan/i, "#4D7FD1"], [/suomen|huuhkaja/i, "#5B8FF0"], [/formula|f1/i, "#FF1E00"],
  [/ralli/i, "#4D9FFF"], [/tennik|federer|us open/i, "#DFFF4F"], [/golf|the open/i, "#4ADE80"],
  [/italia/i, "#4A85E0"],
];

type QuizRow = {
  id: string; slug: string | null; title: string; display_title: string | null;
  teaser: string | null; description: string | null; category: string; collection: string | null; genre: string | null;
  section_tags: string[] | null;
  /** Kausi (kesa / ympari_vuoden): ristiinnostojen porras (Heikki 11.12.2026). */
  kausi?: string | null;
  learn: Learn | null;
  /* Hero-kuvan data (migraatio 20260914_quiz_hero_fields) — visan OMA kuva ja
     sen rajaus; aiemmin kuva tuli kokoelman oletuksesta, jolloin esim.
     golfvisassa näkyi tennisvisan kuva. */
  hero_image: string | null; hero_focal_x: number | null; hero_focal_y: number | null;
  hero_side: string | null; hero_alt: string | null;
  /** Kaupunkisivut (7.11.2026): visan paikkakunnat → "Lisää {elatiivi}" -ryhmä. */
  paikkakunnat?: string[] | null;
  /** "Pelaa seuraavaksi" -pilotti (9.11.2026): sarja-aihe (jääkiekon nhl/arvokisat, jalkapallon valioliiga …). */
  subcollection?: string | null;
  /** SEO-erä A9: Quiz.dateModified */
  updated_at?: string | null;
  /* Aihekohtaiset tulostasot (migraatio 20260928, Instagram-kierros 4) */
  fanitasot?: unknown;
  /* Jakokortin ja jakotekstin nimi (vaihe C, 22.10.2026); tyhjä → lyhennetty title */
  korttinimi?: string | null;
  /** Visasivun haaste ennen peliä (Heikki 27.12.2026), enintään 40 merkkiä. */
  haaste?: string | null;
};

export default async function Peli20({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const quizId = typeof params.quiz_id === "string" ? params.quiz_id : null;
  const slug = typeof params.visa === "string" ? params.visa : null;
  const kuvavisa = typeof params.kuvavisa === "string" ? params.kuvavisa : null;
  const viikkovisa = params.viikkovisa === "1";
  const mega = typeof params.mega === "string" ? params.mega : null;
  // Etusivun Päivän visa -kortin "pelattu"-tila: vain ?paivan_visa=1.
  // 19.9.2026 alkaen Päivän sankari (?paivan_sankari=1) on oma rivinsä, eikä
  // sen pelaaminen saa merkitä Päivän visaa pelatuksi.
  const isSankari = params.paivan_visa === "1";

  const sb = getSupabase();
  /* Virhetilat → tyylitelty 404 (QA-007, 29.8.2026) */
  if (!sb || (!quizId && !slug && !kuvavisa && !mega && !viikkovisa)) notFound();

  /* ── VIIKKOVISA (17.9.2026) ──
     15 kuvaa kaikista kahdeksasta kortistosta, sama visa kaikille koko viikon.
     Sarja on lukittu kantaan (kuvavisa_viikot), joten tässä EI arvota mitään:
     id:t haetaan sellaisenaan ja järjestys on kannan järjestys. Vaihtoehtojen
     järjestys sekoitetaan kuten muissakin kuvavisoissa, koska se on
     kysymyskohtainen eikä vaikuta siihen että visa on sama kaikille. */
  if (viikkovisa) {
    const vv = await getViikkovisa();
    if (!vv) notFound();
    /* Kierros 4 (18.9.2026): viikkotiedot lasketaan TÄSSÄ, palvelimella —
       viikkonumero ja lukituksen avain tulevat kannan funktiosta (Suomen aika),
       päivämääräväli ja "N pv jäljellä" palvelimen kellosta. Selain vain
       vertaa tallennettua avainta tähän, joten lukitus purkautuu maanantaina
       ilman että selaimen kelloon nojataan. */
    const info = viikkoInfo(vv.vuosi, vv.viikko);
    const [rows, kollaasi] = await Promise.all([
      getKuvavisatByIds(vv.kuvaIdt),
      getViikkoKollaasi(vv.kuvaIdt, info.avain),
    ]);
    if (rows.length === 0) notFound();
    const nimi = viikkoNimi(info.viikko, info.kategoria);

    const game: GameQuiz = {
      id: "", // ei quizzes-riviä → pelikertaa ei tallenneta
      title: nimi,
      teaser:
        "Liput, vaakunat, linnut, eläimet, maalaukset, rakennukset, henkilöt sekä " +
        "kasvit ja puut. Sama visa kaikille koko viikon.",
      collectionLabel: "Kuvavisat",
      genreLabel: null,
      hubHref: "/kokoelma/kuvavisat",
      bgImg: "", // K1: kuvavisoissa ei taustakuvaa
      jakoKuva: "/20/kuvavisat/hero-800.webp", // sama kuva kuin /og/kuvavisa/viikko
      /* Formaatin oma aksentti (10A Sinetti), ei putken ja pääpainikkeiden limeä. */
      accent: VIIKKO_AKSENTTI,
      isSankari: false,
      kind: "kuva",
      /* Kuvat tulevat kaikista kortistoista, joten levyn sävy ratkaistaan
         kysymys kerrallaan eikä visan tasolla (ks. GameQuestion.plate). */
      plate: "tumma",
      suoraPolku: "/kuvavisa/viikko",
      challengePath: `/kuvavisa/viikko?taso=${info.avain}&ids=${rows.map((r) => r.id).join(",")}`,
      /* Yksi yritys viikossa: GameClient ei näytä "Pelaa uudelleen" -nappia
         viikkovisalle lainkaan. */
      reloadOnRestart: false,
      autoStart: false,
      kuvaIdt: rows.map((r) => r.id),
      /* "viikko" eikä rows[0].type: haastelinkki tallentaa tämän arvon, ja
         rows[0].type nimesi viikkovisasta jaetun haasteen sen ensimmäisen kuvan
         kortiston mukaan ("Vaakunavisa", 15 kuvaa). Kuvat tulevat silti id:istä. */
      kuvavisaSlug: "viikko",
      /* Haasterivin taso = viikkoavain, jotta /h/<koodi> nimeää haasteen
         "Viikkovisa 38 · Kuvat" vielä viikon vaihduttuakin. */
      taso: info.avain,
      maanosa: null,
      viikko: { ...info, kollaasi },
      jakoNimi: nimi,
      spare: [],
      questions: rows.map((r) => ({
        question: r.question,
        options: sekoita((r.options ?? []).slice(0, 4)),
        correct: r.correct_option,
        fact: r.fact ?? null,
        image: r.image_url,
        credit: r.source_credit ?? null,
        plate: levynSavy(r.type),
      })),
      related: [],
    };
    return <GameClient quiz={game} />;
  }

  /* ── MEGA (3.8.2026, MEGA_SPEC §1): viittauskooste mega_questions-taulusta.
     Mega-rivi voi olla draft (RLS "Mega preview readable") — tuotantosivun
     listaukset eivät näytä sitä ennen julkaisua. Ultimate = kulta. ── */
  if (mega) {
    const { data: mq } = await sb
      .from("quizzes")
      .select("id, slug, title, display_title, teaser, learn")
      .eq("slug", mega)
      // game_mode puuttuu generoiduista tyypeistä (lisätty Portti 1:ssä)
      .eq("game_mode" as unknown as "status", "mega")
      .maybeSingle<{ id: string; slug: string; title: string; display_title: string | null; teaser: string | null; learn: Learn | null }>();
    if (!mq) notFound();
    /* Konteksti mukaan (Heikki 4.8.2026): irrotettu kysymys tarvitsee
       lähdevisan nimen ("Mistä Tommi haaveilee?" → chip "Luottomies: All in").
       Kolme litteää kyselyä — syvä sisäkkäisjoin ei toimi PostgRESTissä. */
    const { data: linkRows } = await sb
      .from("mega_questions" as never)
      .select("question_id, kuvavisa_id, sort_order")
      .eq("mega_quiz_id", mq.id)
      .order("sort_order", { ascending: true });
    const links = (linkRows ?? []) as unknown as Array<{ question_id: string | null; kuvavisa_id: string | null; sort_order: number }>;

    type MegaQ = { id: string; question_text: string; explanation: string | null; answers: Array<{ text: string; is_correct: boolean }>; quiz_id: string };
    const qMap = new Map<string, MegaQ>();
    const qLinkIds = links.filter((l) => l.question_id).map((l) => l.question_id!);
    for (let i = 0; i < qLinkIds.length; i += 100) {
      const { data: qs } = await sb
        .from("questions")
        .select("id, question_text, explanation, answers, quiz_id")
        .in("id", qLinkIds.slice(i, i + 100));
      for (const q of (qs ?? []) as unknown as MegaQ[]) qMap.set(q.id, q);
    }

    /* Sekamuotoinen Mega (Heikki 4.8.2026): kuvarivit kuvavisas-taulusta */
    type MegaKv = { id: string; question: string; image_url: string; options: string[] | null; correct_option: string; fact: string | null; type: string };
    const kvMap = new Map<string, MegaKv>();
    const kvLinkIds = links.filter((l) => l.kuvavisa_id).map((l) => l.kuvavisa_id!);
    if (kvLinkIds.length > 0) {
      const { data: kvs } = await sb
        .from("kuvavisas")
        .select("id, question, image_url, options, correct_option, fact, type")
        .in("id", kvLinkIds);
      for (const k of (kvs ?? []) as unknown as MegaKv[]) kvMap.set(k.id, k);
    }
    const KV_CONTEXT: Record<string, string> = {
      liput: "Kuvavisat · Liput", vaakunat: "Kuvavisat · Vaakunat", linnut: "Kuvavisat · Linnut",
      elaimet: "Kuvavisat · Eläimet", kasvit: "Kuvavisat · Kasvit", henkilot: "Kuvavisat · Henkilöt",
      rakennukset: "Kuvavisat · Rakennukset", kaupungit: "Kuvavisat · Kaupungit", maalaukset: "Kuvavisat · Maalaukset",
    };
    const sourceIds = [...new Set([...qMap.values()].map((q) => q.quiz_id))];
    const { data: sources } = sourceIds.length > 0
      ? await sb.from("quizzes").select("id, title, display_title, collection").in("id", sourceIds)
      : { data: [] };
    /* Konteksti tarvitsee myös LAJIN (Heikki 4.8.2026): pelkkä "Erikoisjoukot"
       ei kerro että kyse on tv-sarjasta → "TV ja suoratoisto · Erikoisjoukot" */
    const srcName = new Map(
      ((sources ?? []) as unknown as Array<{ id: string; title: string; display_title: string | null; collection: string | null }>)
        .map((s) => {
          const name = s.display_title ?? s.title;
          const label = COLLECTION_LABEL[s.collection ?? ""];
          return [s.id, label ? `${label} · ${name}` : name];
        }),
    );

    const questions = links
      .map((l) => {
        if (l.question_id) {
          const q = qMap.get(l.question_id);
          if (!q) return null;
          const answers = q.answers ?? [];
          const correct = answers.find((a) => a.is_correct)?.text ?? answers[0]?.text ?? "";
          return {
            question: q.question_text,
            options: answers.slice(0, 4).map((a) => a.text),
            correct,
            fact: q.explanation,
            context: srcName.get(q.quiz_id),
          };
        }
        if (l.kuvavisa_id) {
          const k = kvMap.get(l.kuvavisa_id);
          if (!k) return null;
          return {
            question: k.question,
            options: (k.options ?? []).slice(0, 4),
            correct: k.correct_option,
            fact: k.fact,
            image: k.image_url,
            context: KV_CONTEXT[k.type] ?? "Kuvavisat",
          };
        }
        return null;
      })
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    if (questions.length === 0) notFound();

    /* "Lisää: Megavisat" = muut julkaistut megat oikeilla ?mega=-linkeillä ja
       oikealla kysymysmäärällä (QA-001, 29.8.2026 — aiemmin quiz_cards-
       listaus antoi megoille "0 kysymystä" ja rikkinäisen quiz_id-linkin). */
    const { data: otherMegas } = await sb
      .from("quizzes")
      .select("id, slug, title, display_title")
      .eq("game_mode" as unknown as "status", "mega")
      .eq("status", "published")
      .neq("id", mq.id)
      .order("created_at", { ascending: false })
      .limit(3);
    const megaIds = ((otherMegas ?? []) as unknown as Array<{ id: string }>).map((m) => m.id);
    const megaCount = await megaMaarat(sb, megaIds);
    const rel = ((otherMegas ?? []) as unknown as Array<{ id: string; slug: string; title: string; display_title: string | null }>)
      .filter((m) => (megaCount.get(m.id) ?? 0) > 0)
      .map((m) => ({ id: m.id, display_title: m.display_title, title: m.title, teaser: null, collection: null, genre: null, question_count: megaCount.get(m.id) ?? 0, slug: m.slug }));

    const game: GameQuiz = {
      id: mq.id,
      title: mq.display_title ?? mq.title,
      teaser: mq.teaser ? maaraTekstiin(mq.teaser, questions.length) : null,
      collectionLabel: "Megavisat",
      genreLabel: `${questions.length} kysymystä · kaikki kokoelmat`,
      hubHref: "/megavisat",
      bgImg: "/20/megavisa.webp",
      accent: "#E8A320",
      isSankari: false,
      kind: "teksti",
      challengePath: `/peli?mega=${encodeURIComponent(mega)}`,
      autoStart: params.aloita === "1",
      /* Haastetun polku (v4 §5): jaettu megatulos (&tulos=n-total) samalla kysymysmäärällä → vertailu ja vastahaaste. */
      haaste: (() => {
        const t = jaettuTulos(params.tulos);
        return t && t.kaikki === questions.length ? { oikein: t.n, kysymyksia: t.kaikki, pisteet: 0 } : undefined;
      })(),
      /* Pelikehys (TOTEUTUSBRIEF §4, 20.10.2026): K1 paluu, K2 aloitus, K4 tulos. Paluu pelimuodon hubiin /megavisat
         (Heikki 16.12.2026: pelimuodon oma hubi on ensisijainen paluukohde). */
      kehys: {
        peli: "Megavisat",
        koti: { href: "/megavisat", nimi: "Megavisat" },
        lause: mq.teaser ? maaraTekstiin(mq.teaser, questions.length) : "Yksi istunto ilman taukoja: pelaa loppuun asti. Vain pisteet ja putki.",
        alarivi: `${questions.length} kysymystä · ${megaDuration(questions.length)} · yksi istunto`,
        /* Näin pelaat (Heikki 22.11.2026): kolme korttia auki, merkkinä kysymysmäärä. */
        nainPelaat: [
          { merkki: String(questions.length), otsikko: "Yksi istunto, ei taukoja", teksti: "Mega ei tallenna välitilaa. Poistuminen kesken päättää kierroksen." },
          { merkki: { kuvake: "ketju" }, otsikko: "Putki ratkaisee", teksti: "Peräkkäiset oikeat kasvattavat kerrointa. Yksi väärä nollaa sen." },
          /* C9 (26.10.2026): yhden kokoelman megassa (Suomen kaupungit) ei "kaikista kokoelmista". */
          mega === "suomen-kaupungit-mega"
            ? { merkki: { kuvake: "nuoli" }, otsikko: "Kaikista kaupunkivisoista", teksti: "Jokaisen kysymyksen yllä näkyy, mistä visasta se on." }
            : { merkki: { kuvake: "nuoli" }, otsikko: "Kaikista kokoelmista", teksti: "Jokaisen kysymyksen yllä näkyy, mistä visasta se on." },
        ],
        seuraavat: seuraavatPelit("megavisat", undefined, 4).filter((p) => !p.href.endsWith(`=${mega}`)).slice(0, 3),
      },
      questions,
      related: rel.map((r) => ({
        id: r.id,
        title: r.display_title ?? r.title,
        meta: `${r.question_count} kysymystä`,
        href: `/peli?mega=${encodeURIComponent(r.slug)}`,
      })),
    };
    return <GameClient quiz={game} />;
  }

  /* ── Kuvavisat 2.0-kuoressa (Heikki 3.8.2026): vasen lava = kuva ──
     Data kuvavisas-taulusta adminin järjestyksessä; mekaniikka sama.
     Pelikertoja ei tallenneta (kuten tuotannossa — ei quizzes-riviä). */
  if (kuvavisa) {
    /* T3 (17.9.2026): teaser = pelisivun aloitusnäkymän intro, Heikin hyväksymät
       tekstit. Kategoriakortin lyhyt kuvaus (max 60 merkkiä) on eri teksti ja
       asuu KATEGORIAT[].kuvaus:issa — näitä kahta ei saa yhdistää. */
    const DECKS: Record<string, { title: string; teaser: string; motif: string; color: string }> = {
      liput: { title: "Lippuvisa", teaser: "Maailman valtioiden liput. Tunnistatko maan pelkän lipun perusteella — tutuimmista harvinaisempiin?", motif: "lippu", color: "#4C9AFF" },
      vaakuna: { title: "Vaakunavisa", teaser: "Suomalaiset vaakunat: maakuntien, kaupunkien ja kuntien tunnukset. Harva tunnistaa edes oman kotiseutunsa — entä sinä?", motif: "vaakuna", color: "#8FC0FF" },
      vaakunat: { title: "Vaakunavisa", teaser: "Suomalaiset vaakunat: maakuntien, kaupunkien ja kuntien tunnukset. Harva tunnistaa edes oman kotiseutunsa — entä sinä?", motif: "vaakuna", color: "#8FC0FF" },
      linnut: { title: "Lintuvisa", teaser: "Nokasta, siivistä ja väreistä: tunnista lintu yhdestä kuvasta ennen kuin se lentää pois.", motif: "lintu", color: "#7CEBC8" },
      elaimet: { title: "Eläinvisa", teaser: "Tunnista eläin yhdestä kuvasta. Tutut ja yllättävämmät lajit panevat lajintuntemuksen koetukselle.", motif: "elain", color: "#2FD9A5" },
      kasvit: { title: "Kasvivisa", teaser: "Kukkia, puita ja muita kasveja lähikuvassa. Tunnistatko kasvin sen tuntomerkeistä ja löydätkö oikean nimen neljästä vaihtoehdosta?", motif: "kasvi", color: "#4ADE80" },
      henkilot: { title: "Henkilövisa", teaser: "Tutut kasvot historiasta ja nykypäivästä. Riittääkö yksi kuva, että tunnistat henkilön?", motif: "kasvot", color: "#F0A24B" },
      rakennukset: { title: "Rakennusvisa", teaser: "Torneista temppeleihin ja pyramideihin: tunnista rakennuksia ja rakennelmia yhdestä kuvasta. Kuinka monta kohdetta tunnistat?", motif: "torni", color: "#F2C230" },
      kaupungit: { title: "Kaupunkivisa", teaser: "Tunnista kaupunki yhdestä näkymästä.", motif: "kaupunki", color: "#F5C462" },
      maalaukset: { title: "Maalausvisa", teaser: "Taiteen klassikot yhdestä kuvasta. Tunnistatko tunnetut teokset — ja niiden tekijät?", motif: "naamio", color: "#E85D9E" },
      /* Viikkovisasta jaettu haaste tulee tähän (?kuvavisa=viikko&ids=...).
         Ei kokoelmasivun kortisto — kuvat tulevat aina id-listasta. */
      /* Haastesivulla ei puhuta "tämän viikon visasta" eikä näytetä
         viikkosinettiä (kierros 4, kohta 6.7): haaste on pelattavissa myös
         viikon vaihduttua, jolloin viikkoviittaus olisi harhaanjohtava. */
      viikko: { title: "Viikkovisa · Kuvat", teaser: "Kuvasarja kaikista kortistoista: liput, vaakunat, linnut, eläimet, maalaukset, rakennukset, henkilöt sekä kasvit ja puut.", motif: "kysymys", color: "#B6FF3C" },
    };
    const deck = DECKS[kuvavisa] ?? { title: "Kuvavisa", teaser: "Tunnista kuvasta.", motif: "kysymys", color: "#4C9AFF" };

    /* Haastelinkin kuvasarja: ?ids=a,b,c → täsmälleen samat kortit samassa
       järjestyksessä. Muuten kortiston oletussarja + 2 varakorttia teknistä
       ohitusta varten (README: rikkinäinen kysymys korvataan ensin). */
    const idsParam = typeof params.ids === "string" ? params.ids : null;
    const wantedIds = idsParam ? idsParam.split(",").map((x) => x.trim()).filter((x) => /^[0-9a-f-]{20,}$/i.test(x)).slice(0, 20) : [];

    /* KUVAVISAT 2.0 (2026-09-17): kokoelmasivun visavariaatiot tulevat tänne
       parametreina — ?taso=helppo|keski|vaikea rajaa vaikeustasolla, ?maanosa=
       rajaa lipun maanosalla. Tuntematon arvo ohitetaan (ei 404), jolloin
       pelaaja saa koko kortiston eikä rikkinäistä linkkiä. Haastelinkki (?ids)
       voittaa aina: siinä kortit on jo lukittu. */
    /* K3 (17.9.2026): ?h=<koodi> tulee /h/<koodi>-reitiltä. Haastajan tulos
       näytetään aloitusnäkymässä ja tulosvertailussa. Tuntematon tai vanhentunut
       koodi ohitetaan hiljaa — peli toimii silti, se on vain tavallinen kierros. */
    const hParam = typeof params.h === "string" ? params.h : null;
    const haaste = hParam ? await haeHaaste(hParam) : null;

    const tasoParam = typeof params.taso === "string" ? params.taso : null;
    /* Viikkovisan haasteessa taso on viikkoavain ("2026-38"), ei vaikeustaso. */
    const taso =
      kuvavisa === "viikko" ? (viikkoAvaimesta(tasoParam) ? tasoParam : null)
      : TASOT.some((t) => t.key === tasoParam) ? tasoParam : null;
    const maanosaParam = typeof params.maanosa === "string" ? params.maanosa : null;
    const maanosa = MAANOSAT.find((m) => m.key === maanosaParam) ?? null;

    /* K2 (UX-korjaus 17.9.2026, päätös 3): jokainen peli arpoo 10 kuvaa kortistosta.
       Aiemmin haku otti 12 ensimmäistä sort_order-järjestyksessä, joten Liput antoi
       aina saman sarjan samassa järjestyksessä (Australia, Albania, Alankomaat…) niin
       sivun latauksella kuin "Pelaa uudelleen" -napilla. Nyt koko (mahdollisesti
       suodatettu) kortisto haetaan ja siitä arvotaan palvelimella 10 + 2 varakorttia.
       Arvonta on palvelimella tarkoituksella: propseina tuleva valmis järjestys ei voi
       tuottaa hydraatioeroa, toisin kuin renderissä tehty Math.random. Haastelinkki
       (?ids=) ohittaa arvonnan kokonaan — siinä sarja on lukittu. */
    /* "viikko" ei ole kortisto: ilman id-listaa ei ole mitään pelattavaa. */
    if (kuvavisa === "viikko" && wantedIds.length === 0) notFound();
    /* Luonto v3.0 (8.10.2026): ?alue=suomi rajaa poolin Suomen lajeihin (vain kaikki-taso). */
    const alue = alueRajaus(kuvavisa, typeof params.alue === "string" ? params.alue : null, taso);
    const allRows =
      wantedIds.length > 0
        ? await getKuvavisatByIds(wantedIds)
        : await getKuvavisat(kuvavisa, 500, { taso, tagit: maanosa ? [...maanosa.tagit] : null, tagsSisaltaa: alue ? [alue.tag] : null });
    /* Haastelinkissä (ids) pooli haetaan erikseen, jotta harhauttimet tulevat koko Suomen poolista. */
    const aluePooli = alue ? (wantedIds.length > 0 ? await getKuvavisat(kuvavisa, 500, { tagsSisaltaa: [alue.tag] }) : allRows) : [];
    const arvottu = wantedIds.length > 0 ? allRows : sekoita(allRows);
    const rows0 = wantedIds.length > 0 ? arvottu : arvottu.slice(0, 10);
    /* Vaihe E: haastetunnuksen kysymyskortista (/h/<koodi>?k=<id>) sarja alkaa kaverin kuvalla. */
    const kKuva = haaste && typeof params.k === "string" ? rows0.findIndex((r) => r.id === params.k) : -1;
    const rows = kKuva >= 0 ? [rows0[kKuva], ...rows0.filter((_, i) => i !== kKuva)] : rows0;
    const spareRows = wantedIds.length > 0 ? [] : arvottu.slice(10, 12);
    if (rows.length === 0) notFound();

    /* Ristiinnostot: muut aktiiviset kortistot */
    const { data: deckRows } = await sb.from("kuvavisas").select("type, active");
    const counts = new Map<string, number>();
    for (const r of (deckRows ?? []) as Array<{ type: string; active: boolean }>) {
      if (r.active) counts.set(r.type, (counts.get(r.type) ?? 0) + 1);
    }
    const related = [...counts.entries()]
      .filter(([type, n]) => n >= 5 && type !== kuvavisa && DECKS[type])
      .slice(0, 3)
      .map(([type, n]) => ({
        id: `kv-${type}`,
        title: DECKS[type].title,
        meta: `${Math.min(n, 10)} kuvaa`,
        href: `/kuvavisa/${type}`,
      }));

    /* Vaihtoehtojen järjestys sekoitetaan per kysymys: aiemmin oikea vastaus oli
       joka pelissä samalla paikalla, koska options tuli kannasta vakiojärjestyksessä. */
    const toQ = (r: (typeof rows)[number]) => ({
      id: r.id,
      question: r.question,
      // Rajatussa visassa harhauttimet samasta poolista (ei Pumaa Suomen eläimissä).
      options: alue
        ? sekoita([r.correct_option, ...poolinHarhauttimet(r.correct_option, r.options ?? [], r.similarity_group, aluePooli, sekoita)])
        : sekoita((r.options ?? []).slice(0, 4)),
      correct: r.correct_option,
      fact: r.fact ?? null,
      image: r.image_url,
      /* K6: lähdemerkintä kuvalevyn alle, kannasta. 94 riviä on ilman → rivi
         jää niillä pois kokonaan. Kovakoodattua "Wikimedia Commons" ei tule. */
      credit: r.source_credit ?? null,
      /* Levyn sävy kysymyskohtaisesti: haastelinkki voi kantaa sekakortistoisen
         sarjan (viikkovisan haaste), jolloin visan tason arvo olisi väärä
         osalle kuvista. Yhden kortiston visassa tulos on sama kuin ennen. */
      plate: levynSavy(r.type),
    });
    /* K6: vaalea kuvalevy grafiikalle (liput, vaakunat, maalaukset), tumma
       valokuville — sama laatikko ja sama object-fit: contain molemmissa.
       Tyyppi luetaan riviltä eikä URL-slugista, koska slug ja kannan `type`
       eroavat osassa kortistoja (esim. /peli?kuvavisa=vaakuna → "vaakunat"). */
    const levy = KATEGORIAT.find((k) => k.type === rows[0]?.type)?.sovitus === "contain" ? "vaalea" : "tumma";
    const variaatio = alue?.otsikko ?? variaationNimi(kuvavisa, taso, maanosa?.key ?? null);
    /* Pikakorjaus 22.10.2026: aloitus näytti desktopilla tyhjän mustan alueen (ei heroa). Hero = kortiston
       esikatselukuva kuten Kuvavisat-kokoelman kortissa; grafiikka (liput, vaakunat, maalaukset) kokonaisena
       sumennetulla taustalla. Viikkovisan haasteella (sekakortisto) ei kansikuvaa. */
    const kansi = kuvavisa === "viikko" ? null : await kuvavisanKansi(rows[0]?.type, new Set(rows.map((r) => r.id)));
    const game: GameQuiz = {
      id: "", // ei quizzes-riviä → pelikertaa ei tallenneta
      /* T4: "Afrikan liput" / "Vaikeat liput" — sama nimi kuin kokoelmasivun linkissä. */
      title: variaatio ?? deck.title,
      teaser: deck.teaser,
      collectionLabel: "Kuvavisat",
      genreLabel: null,
      hubHref: "/kokoelma/kuvavisat",
      /* K1: ei taustakuvaa kuvavisoissa — tasainen brändipohja, ks. GameClient. */
      bgImg: "",
      hero: kansi
        ? {
            image: kansi.src,
            focalX: 0.5,
            focalY: 0.45,
            side: "right",
            alt: `${variaatio ?? deck.title}${kansi.lahde ? `. Kuva: ${kansi.lahde}` : ""}`,
            kind: "kuva",
            mode: kansi.sovitus === "contain" ? "fit-blur" : "cover",
            sovitus: kansi.sovitus === "contain" ? "contain" : undefined,
          }
        : null,
      /* Kuvavisat = designin sininen (kuvavisa-README) */
      accent: "#3B82F6",
      isSankari: false,
      kind: "kuva",
      plate: levy,
      suoraPolku: jakoOsoite(`/kuvavisa/${encodeURIComponent(kuvavisa)}`, params, ["taso", "maanosa", "alue"]),
      challengePath: `/kuvavisa/${encodeURIComponent(kuvavisa)}?ids=${rows.map((r) => r.id).join(",")}${alue ? `&alue=${alue.key}` : ""}`,
      /* Haastelinkillä sarja on lukittu → ei uudelleenlatausta "Pelaa uudelleen" -napista. */
      reloadOnRestart: wantedIds.length === 0,
      autoStart: params.aloita === "1",
      /* K3: kuvasarja selaimeen, jotta tulosnäkymä voi luoda lyhyen
         haastetunnuksen (RPC) ilman että id:t ovat osoiteriville asti. */
      kuvaIdt: rows.map((r) => r.id),
      kuvavisaSlug: kuvavisa,
      taso: taso ?? null,
      maanosa: maanosa?.key ?? null,
      haaste: haaste
        ? {
            oikein: haaste.oikein, kysymyksia: haaste.kysymyksia, pisteet: haaste.pisteet,
          }
        : undefined,
      /* Jakonimi ilman "visa"-häntää (v4 §2): variaatio tai kortiston nimi ("Maiden liput"). */
      jakoNimi: variaatio ?? kuvavisanNimi(kuvavisa),
      spare: spareRows.map(toQ),
      questions: rows.map(toQ),
      related,
    };
    return <GameClient quiz={game} />;
  }

  /* LASTEN VISAT (9.10.2026): target_age 4-7 / 8-12 → oma pelinäkymä (lib/lapset/data.ts).
     Previewssä myös luonnokset, tuotannossa vain julkaistut. */
  const lasten = await haeLastenVisa({ slug, quizId });
  if (lasten) {
    /* Visapakettien SEO-brief 1.11.2026: lasten jouluvisasta linkki joulun visapaketin lastenversioon (aihe = osiotagi). */
    const [muut, paketti] = await Promise.all([haeMuutLastenVisat(lasten), tulosPakettiLinkki(lasten.aihe ? [lasten.aihe] : [], "lapset")]);
    /* Vaihe 5: sulje-nappi vie /lapset-sivulle, kun se on näkyvissä (LAPSET_ENABLED / preview). */
    /* Haastetun polku (Heikki 18.12.2026): isompien jaettu tulos ?tulos=8-10 samalla kysymysmäärällä → "Kaverisi sai 8/10".
       Pienten visassa ei ole pisteitä, joten heille ei haastetta. */
    const jt = jaettuTulos(params.tulos);
    const lastenHaaste = lasten.ika === "8-12" && jt && jt.kaikki === lasten.kysymykset.length ? { oikein: jt.n, kysymyksia: jt.kaikki } : null;
    /* Lasten visasivu 2.0 (22.12.2026): isommilla 1. kysymys heti, alla vain lasten visoja. ?valinta=1–4 = vastaus annettiin
       jo toisen lasten visan kortissa. */
    const uusi = LAPSET2.has(lasten.slug);
    const haasteet = uusi && lasten.ika === "8-12" ? await haeLastenHaasteet(muut) : [];
    const valinta = typeof params.valinta === "string" && /^[1-4]$/.test(params.valinta) ? Number(params.valinta) - 1 : null;
    return <LastenPeli visa={lasten} muut={muut} uusi={uusi} haasteet={haasteet} kaikki={lapsetNakyvissa() ? LAPSET_SIVU : null} alkuValinta={lasten.ika === "8-12" ? valinta : null} paketti={paketti} haaste={lastenHaaste} takaisin={lapsetNakyvissa() ? LAPSET_SIVU : lasten.kokoelma ? `/kokoelma/${lasten.kokoelma}` : "/"} />;
  }

  const VISAN_KENTAT = "id, slug, title, display_title, teaser, description, category, collection, genre, subcollection, section_tags, kausi, learn, hero_image, hero_focal_x, hero_focal_y, hero_side, hero_alt, fanitasot, korttinimi, haaste, paikkakunnat, updated_at";
  let q = sb
    .from("quizzes")
    .select(VISAN_KENTAT)
    .eq("status", "published");
  q = quizId ? q.eq("id", quizId) : q.eq("slug", slug!);
  let { data: quiz } = await q.maybeSingle<QuizRow>();
  /* Esikatselu (Euroviisut-brief 28.11.2026 §4): luonnoskokoelman luonnosvisa pelattavissa, jotta kokoelmasivu toimii
     täytenä. Vain VERCEL_ENV ≠ production ja vain luonnoskokoelman osiotageilla (lib/kokoelmat/luonnokset.ts). */
  const luonnos = !quiz ? luonnosAsiakas() : null;
  let luonnosVisa = false;
  if (luonnos) {
    let lq = luonnos.from("quizzes").select(VISAN_KENTAT).eq("status", "draft");
    lq = quizId ? lq.eq("id", quizId) : lq.eq("slug", slug!);
    const { data: l } = await lq.maybeSingle<QuizRow>();
    if (l && luonnosSallittu(l.section_tags)) {
      quiz = l;
      luonnosVisa = true;
    }
  }
  if (!quiz) notFound();
  const kysymysAsiakas = (luonnosVisa && luonnos ? luonnos : sb) as typeof sb;

  /* Nostalgia-tagin visa: koti Nostalgia (paluulinkki, ristiinnostot), Heikki 10.12.2026. */
  const resolved = visanKoti(quiz);
  /* Visasivu 3 (Heikki 25.12.2026): kaikki tietovisat paitsi Päivän visana pelattava ja luonnoskokoelman esikatselu. */
  const visa3 = !isSankari && !luonnosVisa;
  /* Ristiinnostot (SEO-erä A3): portaittainen, satunnaistettu haku — ks. lib/related.ts. */
  const pakettiLinkki = tulosPakettiLinkki(quiz.section_tags);
  const [{ data: qs }, genreRes, relatedRes, celebRes, mukana, paikka] = await Promise.all([
    kysymysAsiakas
      .from("questions")
      .select("id, sort_order, question_text, explanation, answers, audio")
      .eq("quiz_id", quiz.id)
      .order("sort_order", { ascending: true }),
    quiz.genre
      ? sb.from("genres" as never).select("label").eq("collection", quiz.collection ?? "").eq("genre_key", quiz.genre).maybeSingle()
      : Promise.resolve({ data: null }),
    visa3 ? Promise.resolve({ data: [] }) : haeRistiinnostot(sb, quiz, resolved).then((data) => ({ data })),
    /* Henkilövisan kuva tulee celebrities-riviltä (Wikipedia/Wikimedia), ei
       kokoelmakartasta — henkilövisoja on 243 eikä niille ole omia kuvia. */
    quiz.collection === "tunnetut-henkilot"
      ? sb.from("celebrities").select("name, role, image_url, wikipedia_url, nimi_elatiivi, laji, ryhma, suomalainen, politiikka_roolit, death_date" as never).eq("trivia_quiz_id", quiz.id).maybeSingle()
      : Promise.resolve({ data: null }),
    visa3 ? Promise.resolve([]) : haeVisassaMukana(sb, quiz.id),
    /* Kaupunkisivut (brief 7.11.2026 §2): saman paikkakunnan visat omana ryhmänään ennen ristiinnostoja. */
    haePaikkakunnanMuutVisat(quiz),
  ]);

  const collection = quiz.collection ?? "yleistieto";
  let accent = resolved.accent;
  if (collection === "urheilu") {
    for (const [re, c] of TEAM_COLORS) if (re.test(quiz.title)) { accent = c; break; }
  }

  /* KULTTUURI/LUONTO/URHEILU (Heikki 6.8.-13.8.2026): visan oma kuva
     pelinakymaan - intro, desktop-lava, mobiilin kuvakaista ja tuloskortti.
     Fallback kokoelman herokuvaan jos uudelle visalle ei ole viela kuvaa. */
  const topicImg =
    collection === "kulttuuri" ? kulttuuriImg(quiz.slug) :
    collection === "luonto" ? luontoImg(quiz.slug) :
    collection === "urheilu" ? urheiluImg(quiz.slug) :
    collection === "matkakohteet" ? maantietoImg(quiz.slug) :
    /* Juhlat (Heikki 16.12.2026): visan oma juhlakuva. Kokoelman yhteinen tausta on halloween-kuva, joka näkyi
       pelinäkymässä myös joulun visoissa. */
    collection === "juhlat" ? quiz.hero_image ?? null :
    null;

  const genreLabel = (genreRes.data as { label: string } | null)?.label ?? null;

  const learn = quiz.learn ?? null;

  /* ── HERO (CD kierros 4–5, Heikin spesifikaatio 13.9.2026) ──
     Uusi aloitusnäkymä otetaan käyttöön visakohtaisesti: kun visalla on oma
     hero-kuva, tai kun osoitteessa on ?hero=uusi (kuvattoman heron testaus).
     Näin 584 julkaistua visaa säilyy ennallaan testivaiheen ajan.
     Kuvan lähde: visan oma hero_image → kokoelman visakohtainen kuvakartta
     (topicImg) → ei kuvaa. Kokoelman geneeristä kuvaa EI käytetä herona —
     se on juuri se virhe, jossa golfvisa sai tennisvisan kuvan. */
  const heroParam = typeof params.hero === "string" ? params.hero : null;
  const isPerson = collection === "tunnetut-henkilot";
  const celeb = (celebRes.data ?? null) as unknown as { name: string; role: string | null; image_url: string | null; wikipedia_url?: string | null; nimi_elatiivi?: string | null; laji?: string | null; ryhma?: string | null; suomalainen?: boolean | null; politiikka_roolit?: string[] | null; death_date?: string | null } | null;
  /* "Pelaa seuraavaksi" (toteutusbrief 8.11.2026): pilotti kaikki urheilu (Heikki 9.11.) ja kaikki henkilövisat (11.11.).
     Muut visat: null → ennallaan. */
  /* Nostalgian visoissa ei pilottia: ehdotukset tulevat Nostalgia-kokoelmasta (ristiinnostot), Heikki 10.12.2026. */
  const seuraavaksi = resolved.key === "nostalgia" ? null : await haeSeuraavat(sb, {
    id: quiz.id, slug: quiz.slug, title: quiz.title, display_title: quiz.display_title,
    collection: quiz.collection, category: quiz.category, genre: quiz.genre, subcollection: quiz.subcollection ?? null,
    paikkakunnat: quiz.paikkakunnat ?? null, henkilonLaji: isPerson ? celeb?.laji ?? null : null,
    henkilonRyhma: isPerson ? celeb?.ryhma ?? null : null, henkilonRoolit: isPerson ? celeb?.politiikka_roolit ?? null : null,
    henkiloKuoli: isPerson ? celeb?.death_date ?? null : null,
    /* Paikan 3 (Tänään) testipäivä vain esikatselussa ja paikallisesti: ?sk_pvm=2026-11-13. */
    testipaiva: process.env.VERCEL_ENV !== "production" && typeof params.sk_pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.sk_pvm) ? params.sk_pvm : null,
  }).catch(() => null);
  /* Saman aiheen Kumpi? aina kun sellainen on (Heikki 12.12.2026): urheilun ja henkilöiden toisen pelimuodon ensimmäinen. */
  const kumpi = visanKumpi({ ...quiz, koti: resolved.key, henkilo: isPerson ? celeb : null });
  if (kumpi && seuraavaksi) seuraavaksi.p2.unshift({ ...kumpi, pelattuAvain: `kumpi:${kumpi.href.split("?")[0].split("/").pop()}` });
  /* Henkilöhaasteen pilotti (12.12.2026): tuloksen alla jatko saman henkilön muihin peleihin ja paluulinkki hänen sivulleen. */
  const haasteSlug = isPerson && celeb ? henkiloSlug(celeb.name) : null;
  const henkilohaaste = !visa3 && celeb && haasteSlug && onPilotissa(haasteSlug)
    ? { slug: haasteSlug, nimi: celeb.name, kuva: henkiloKuva(celeb.image_url), visaId: quiz.id, peleja: PILOTTI[haasteSlug].peleja }
    : null;
  /* Suositukset 1.2 (Heikki 15.–16.12.2026): uusi tulosnäkymä (pääsuositus + täsmäsuositukset) kaikissa kokoelmissa.
     Pilotit Juhlat ja pyhät, Luonto ja Suomen kaupungit omilla säännöillään, muut yleisillä (lib/seuraavaksi/pilotit.ts);
     urheilun ja henkilöiden nykyiset erityissäännöt (seuraavaksi) ovat yleisten sääntöjen alku. Henkilöhaasteen pilotin
     17 visaa säilyttävät oman tulosnäkymänsä (jatko saman henkilön peleihin). */
  const suositukset = henkilohaaste ? null : await haeSuositukset(sb, {
    id: quiz.id, slug: quiz.slug, collection: quiz.collection, category: quiz.category, subcollection: quiz.subcollection ?? null,
    genre: quiz.genre, paikkakunnat: quiz.paikkakunnat ?? null, section_tags: quiz.section_tags ?? null,
    koti: resolved.key, kotiHub: resolved.hub, seuraavat: seuraavaksi,
    /* Visasivu 3: "Pelaa seuraavaksi" on Pelaa myös nämä -listan ensimmäinen pelaamaton visa. */
    moottori: visa3 ? (await haeSuosituslista(quiz.id).catch(() => null))?.visat : undefined,
    testipaiva: process.env.VERCEL_ENV !== "production" && typeof params.sk_pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.sk_pvm) ? params.sk_pvm : null,
  }).catch(() => null);
  /* Wikimedian thumb-osoitteessa leveys on polussa (".../330px-Tiedosto.jpg").
     Kannassa olevat kuvat ovat 330 px leveitä — liian pieniä 3:4-kortille — ja
     Wikimedia hyväksyy vain tietyt kokoportaat, joista 1280 on suurin toimiva.
     Alkuperäistä tiedostoa ei käytetä (voi olla useita megatavuja). */
  const wikiThumb = (url: string | null, width: number): string | null =>
    url && /\/thumb\//.test(url) ? url.replace(/\/(\d+)px-/, `/${width}px-`) : url;
  /* Visan oma kuva tulee kannasta (quizzes.hero_image; taustatäyttö
     19.9.2026, scripts/hero-image-backfill.ts). Henkilövisan kuva on sankarin
     celebrities.image_url. Koodissa ei enää johdeta polkua slugista. */
  const heroImage = quiz.hero_image ?? (isPerson ? wikiThumb(celeb?.image_url ?? null, 1280) : null);
  const heroSrcSet = !quiz.hero_image && isPerson && celeb?.image_url
    ? [wikiThumb(celeb.image_url, 330), wikiThumb(celeb.image_url, 1280)]
        .filter(Boolean)
        .map((u, i) => `${u} ${i === 0 ? 330 : 1280}w`)
        .join(", ")
    : null;
  /* Tunnetut henkilöt (246 julkaistua visaa) saa uuden heron ilman
     ?hero=uusi-parametria: jokaisella on celebrities-rivillä kuva, joten
     kokoelma on kokonaan valmis eikä jää puolitiehen. (Heikki 19.9.2026) */
  /* Heikin linjaus 19.9.2026: hero aktivoituu AINA kun visalla on oma kuva
     (hero_image, henkilön kuva tai kokoelman visakohtainen kuva). Kuvattomat
     visat säilyttävät vanhan aloitusnäkymän; ?hero=uusi näyttää niille
     kuvattoman heron testiksi. */
  const heroOn = heroImage != null || heroParam === "uusi";
  /* Kasvokuvissa kiinnostava kohta on ylhäällä (CD: 0.12–0.18). Visakuvissa (11.10.2026) kohdepiste
     lasketaan kuvan sisällöstä, jos sitä ei ole asetettu käsin (lib/herotila.ts heroFokus). */
  const fokus = isPerson
    ? { x: quiz.hero_focal_x != null ? Number(quiz.hero_focal_x) : 0.5, y: quiz.hero_focal_y != null ? Number(quiz.hero_focal_y) : 0.15 }
    : heroFokus(quiz.hero_image, quiz.hero_focal_x, quiz.hero_focal_y);
  const heroFocalX = fokus.x;
  const heroFocalY = fokus.y;
  /* hero_side on tallennettu kenttä: asetettu arvo voittaa laskennan aina.
     Henkilövisassa sääntöä ei ajeta lainkaan — kortti on aina oikealla. */
  const heroSide: "left" | "right" =
    isPerson ? "left"
    : quiz.hero_side === "left" || quiz.hero_side === "right" ? quiz.hero_side
    : heroFocalX > 0.5 ? "left" : "right";
  const hero = heroOn
    ? {
        image: heroImage,
        focalX: heroFocalX,
        focalY: heroFocalY,
        side: heroSide,
        alt: quiz.hero_alt ?? (isPerson && celeb ? `${celeb.name}. Kuva: Wikimedia Commons` : null),
        srcSet: heroSrcSet,
        /* Varaosoite: jos 1280 px:n thumbia ei ole (alkuperäinen kapeampi),
           selain jäisi ilman kuvaa. Silloin palataan kannan 330 px:n kuvaan. */
        srcSmall: !quiz.hero_image && isPerson ? celeb?.image_url ?? null : null,
        /* Henkilövisan yläotsikko: ammatti suoraan kannasta (TEEMAKARTTA:
           kortti näyttää tarkan ammatin, ei geneeristä "urheilija"). */
        roleLabel: isPerson ? celeb?.role ?? null : null,
        kind: (isPerson ? "henkilo" : heroImage ? "kuva" : "ei-kuvaa") as "henkilo" | "kuva" | "ei-kuvaa",
        mode: heroMode(quiz.hero_image),
      }
    : null;

  /* Samaa visaa ei näytetä kahdesti: paikkakunnan visat pois ristiinnostoista. */
  const paikkaIdt = new Set(paikka?.visat.map((v) => v.id) ?? []);
  const relatedRows = ((relatedRes.data ?? []) as RelatedRow[]).filter((r) => !paikkaIdt.has(r.id));
  /* Henkilövisan kortti vie henkilösivulle (brief 11.12.2026), ei parametrittomaan /visa/<slug>-ohjaukseen. */
  const henkiloVisat = await haeHenkiloVisat();
  const relHref = (r: RelatedRow) => visaTaiHenkiloHref(r, henkiloVisat);
  /* Henkilövisan ristiinnostokortin kuva (Heikki 10.12.2026: Spede ja Loiri ilman kuvaa): henkilövisalla ei ole
     hero_imagea, joten kuva tulee celebrities-riviltä omana kopiona (henkiloKuva), kuten kokoelmasivuilla. */
  const henkiloIdt = relatedRows.slice(0, 3).filter((r) => r.collection === "tunnetut-henkilot" && !r.hero_image).map((r) => r.id);
  const relHenkiloKuvat = new Map<string, string>();
  if (henkiloIdt.length) {
    const { data } = await sb.from("celebrities").select("trivia_quiz_id, image_url").in("trivia_quiz_id", henkiloIdt);
    for (const c of (data ?? []) as Array<{ trivia_quiz_id: string | null; image_url: string | null }>) {
      const k = henkiloKuva(c.image_url);
      if (c.trivia_quiz_id && k) relHenkiloKuvat.set(c.trivia_quiz_id, k);
    }
  }

  const game: GameQuiz = {
    id: quiz.id,
    title: quiz.display_title ?? quiz.title,
    /* SEO-pikakorjaus (1.9.2026): teaser täytetty vain 29 %:lle visoista,
       description 97 %:lle (claude/SEO_PIKATARKISTUS_2026_09_01.md kohta 2).
       description toimii nyt fallbackina, jotta hero-teksti ei jää tyhjäksi
       lähes millekään visalle. */
    teaser: learn?.intro ?? quiz.teaser ?? quiz.description,
    collectionLabel: resolved.label,
    genreLabel,
    hubHref: resolved.hub,
    bgImg: topicImg ?? resolved.bg,
    topicImg,
    /* Kysymysnäkymän kuva (Heikki 16.12.2026): visan oma kuva, ei kokoelman yleiskuvaa. Järjestys: visan oma hero_image
       (rajaus sen kohdepisteestä) → henkilövisassa henkilön oma kopio henkiloKuva()-apurilla (UI-sääntö 8; ilman kopiota
       ei kuvaa, ei kollaasia) → muut visat ennallaan (bgImg). Henkilökuvan rajaus 25 %: mobiilin matalassa
       kuvakaistassa (375 × 667: 62 px) 15 % näytti vain otsan, 25 % silmät (mitattu esikatselussa 16.12.2026). */
    ...(quiz.hero_image
      ? { mediaKuva: quiz.hero_image, mediaKuvaPos: `${Math.round(heroFocalX * 100)}% ${Math.round(heroFocalY * 100)}%`, mediaSrcSet: kuvanSrcSet(quiz.hero_image) ?? null }
      : isPerson ? { mediaKuva: henkiloKuva(celeb?.image_url), mediaKuvaPos: "50% 25%" } : {}),
    hero,
    /* Jakoikkunan pikkukuva omasta kopiosta, ei Wikimediasta (UI-sääntö 8, Heikki 27.12.2026). */
    jakoKuva: !quiz.hero_image && isPerson ? henkiloKuva(celeb?.image_url) : null,
    accent,
    isSankari,
    /* Henkilösivun "Aloita visa" (Heikki 4.10.): ?aloita=1 → suoraan 1. kysymykseen, ei aloitusnäkymää. */
    autoStart: params.aloita === "1",
    kind: "teksti",
    challengePath: visaHref(quiz),
    /* SUOMEN KAUPUNGIT -matkapassi (28.8.2026): kun visa on yksi 20:sta
       kaupunkivisasta, GameClient kirjoittaa leiman localStorageen pelin
       päättyessä (ks. lib/kaupungit.ts, KaupunkiPelilauta.tsx). */
    /* Erä B6: henkilösivu. Elatiivi kannasta (Cowork), muuten koko nimi — ei generoitua taivutusta. */
    henkilo:
      isPerson && celeb
        ? {
            href: henkiloHref(celeb.name),
            /* C6 (Heikki 25.10., brief 15.11.2026): näkyvä rivi "Nimi · rooli · Henkilösivu →" aloitus- ja tulosnäkymään.
               Rooli pienellä alkukirjaimella (ei lyhenteissä: "ABBA-laulaja" pysyy). Ei ikää: ikä on henkilösivun koukku. */
            nimi: celeb.name,
            rooli: celeb.role?.trim() ? pieniAlkukirjain(celeb.role.trim()) : null,
          }
        : null,
    /* Visapakettien SEO-brief 1.11.2026: jouluvisan tulosnäkymästä tekstilinkki joulun visapakettiin. */
    paketti: await pakettiLinkki,
    paikka: paikka
      ? {
          otsikko: paikka.otsikko,
          kaikki: paikka.kaikki,
          visat: paikka.visat.map((v) => ({ id: v.id, title: v.title, meta: `${v.question_count} kysymystä`, href: v.href, kuva: v.kuva, kuvaPos: v.kuvaPos })),
        }
      : null,
    henkilohaaste,
    joulupelit: onJouluvisa(quiz.slug) ? joulupelit() : null,
    seuraavaksi,
    suositukset,
    kumpi: kumpi && !seuraavaksi && !suositukset ? { id: kumpi.id, title: `Kumpi? ${kumpi.nimi}`, href: kumpi.href, kuva: kumpi.kuva, ala: kumpi.rivi ?? "" } : null,
    citySlug: KAUPUNGIT.find((c) => c.quizSlug === quiz.slug)?.id ?? null,
    jakoNimi: korttinimi({ korttinimi: quiz.korttinimi, title: quiz.display_title ?? quiz.title }),
    fanitasot:
      Array.isArray(quiz.fanitasot) && quiz.fanitasot.length === 5 && quiz.fanitasot.every((t) => typeof t === "string" && t.trim())
        ? (quiz.fanitasot as string[]).map((t) => t.trim())
        : null,
    /* Oljenkorret kysymysmäärän mukaan (lib/oljenkorret.ts, Heikki 19.12.2026), myös Päivän visassa. */
    oljenkorret: oljenkorsiMaara((qs ?? []).length),
    questions: (qs ?? []).map((row) => {
      const answers = (row.answers as Array<{ text: string; is_correct: boolean }>) ?? [];
      const correct = answers.find((a) => a.is_correct)?.text ?? answers[0]?.text ?? "";
      return {
        id: row.id,
        audio: row.audio != null,
        question: row.question_text,
        options: answers.slice(0, 4).map((a) => a.text),
        correct,
        fact: row.explanation,
      };
    }),
    mukana,
    related: (relatedRows.slice(0, 3)).map((r) => ({
      id: r.id,
      title: r.display_title ?? r.title,
      meta: `${r.question_count} kysymystä`,
      href: relHref(r),
      ika: r.target_age ?? null,
      ...visanKorttikuva(r),
      ...(relHenkiloKuvat.has(r.id) ? { kuva: relHenkiloKuvat.get(r.id)!, kuvaPos: "50% 15%" } : {}),
      /* Nostalgian visa ehdottaa vain Nostalgiaa: kortin alarivi kokoelman nimi, ei visan oma kokoelma (Heikki 10.12.). */
      kokoelma: resolved.key === "nostalgia" ? resolved.label : COLLECTION_LABEL[r.collection ?? ""] ?? undefined,
    })),
  };

  if (game.questions.length === 0) notFound();

  if (visa3) {
    const { samasta, sisar } = await haeSamasta({
      ...quiz, subcollection: quiz.subcollection ?? null, paikkakunnat: quiz.paikkakunnat ?? null, section_tags: quiz.section_tags ?? null, display_title: quiz.display_title ?? null,
      henkilo: celeb && game.henkilo ? { nimi: celeb.name, href: game.henkilo.href } : null,
      kaupunkisivu: quiz.category === "kaupungit" ? paikka?.kaikki ?? null : null,
    }).catch(() => ({ samasta: null, sisar: null }));
    const kuva = isPerson ? quiz.hero_image ?? henkiloKuva(celeb?.image_url) : (collection === "musiikki" && quiz.hero_image && quiz.slug ? kaistakuva(quiz.slug) : null) ?? quiz.hero_image;
    const kevyt = pieniKuva(kuva, "640");
    const kuvaY = KAISTAN_Y[quiz.slug ?? ""] ?? heroFocalY;
    game.visa3 = {
      vari: resolved.key === "jalkapallo" && accent === resolved.accent ? "#35D6A0" : accent,
      aihe: collection === "urheilu" ? lajiAvaimella(visanLaji(quiz).avain).hub.teksti : resolved.label,
      haaste: quiz.haaste?.trim() || null,
      kuva: kuva ? { muoto: isPerson ? "henkilo" : "kaista", src: kuva, srcSet: kuvanSrcSet(kuva) ?? (kevyt !== kuva ? `${kevyt} 640w, ${kuva} 1280w` : null), pos: `${Math.round(heroFocalX * 100)}% ${Math.round(kuvaY * 100)}%` } : null,
      samasta,
      sisar,
      kokoelmaHref: resolved.hub,
    };
  }

  /* Haastetun polku (Tulosnäkymä ja jakaminen, vaihe A, 21.10.2026): /visa/<slug>?tulos=7-10 (middleware → ?tulos=)
     tuo kaverin tuloksen aloitukseen ja tulosvertailuun. Virheellinen arvo (puuttuu, ei numero, n > total) →
     tavallinen näkymä. */
  const tulosHaaste = typeof params.tulos === "string" ? params.tulos.match(/^(\d{1,3})-(\d{1,3})$/) : null;
  if (tulosHaaste) {
    const oikein = Number(tulosHaaste[1]), kysymyksia = Number(tulosHaaste[2]);
    if (kysymyksia > 0 && oikein <= kysymyksia) game.haaste = { oikein, kysymyksia, pisteet: 0 };
  }
  /* Vaihe E: vanhoista kysymyskortin linkeistä (&k=<id>) visa alkaa kaverin kysymyksellä, muut perässä normaalisti.
     k hyväksytään vain, jos kysymys kuuluu visaan; muuten parametri ohitetaan. Uudet linkit eivät kanna k:ta (v4). */
  const kParam = typeof params.k === "string" ? params.k : null;
  /* Henkilösivun korttikokeilu (11.11.2026): ?aloita=1&k=<id> ilman haastetta → visa alkaa kortin kysymyksellä, ei
     haastebanneria (game.haaste pysyy tyhjänä). */
  const kIndeksi = kParam ? game.questions.findIndex((q) => q.id === kParam) : -1;
  if (kIndeksi >= 0) {
    game.questions = [game.questions[kIndeksi], ...game.questions.filter((_, i) => i !== kIndeksi)];
    /* Henkilösivun visanosto (brief 11.12.2026): &valinta=1–4 = vastaus kortin kysymykseen annettiin jo henkilösivulla
       (sama vaihtoehtojärjestys kuin tässä). Oikeellisuus ratkaistaan vasta pelissä; henkilösivun HTML ei tiedä sitä. */
    const v = typeof params.valinta === "string" && /^[1-4]$/.test(params.valinta) ? Number(params.valinta) - 1 : null;
    if (v != null && game.autoStart && v < game.questions[0].options.length) game.alkuValinta = v;
  }

  const collectionLabel = resolved.label;
  const hubHref = resolved.hub;

  return (
    <>
      <GameClient quiz={game} />
      {/* AIHEOPAS POISTETTU ALOITUSNÄKYMÄSTÄ (Heikki 2026-09-16).
          Aiempi ssr-LearnArticle näytti koko aiheoppaan (Pikafaktat + UKK)
          visan aloitussivulla ja SSR-HTML:ssä. Se vuoti Suomen marjat -visassa
          kaikki 10/10 vastausta ja teki sivusta "SEO-kalastelijan" oloisen.
          Poistettu tietoisesti — SEO-hyöty menetetään ja ansaitaan takaisin
          muulla, laadukkaammalla tavalla. ÄLÄ palauta tätä renderöimään learnia
          aloitussivulle. (learn-data säilyy kannassa ja käytetään yhä metassa,
          rivi ~455.) Loppunäkymän oppimissisältö on GameClientin oma (päätös 4a).
          Murupolku + ristiinnostot (alla) jäävät: laillista sisäistä linkitystä,
          ei vastausvuotoa. */}

      {/* Crawlattavat sisäiset linkit: murupolku + ristiinnostot. Ennen näitä
          sivulla oli vain kaksi sisäistä linkkiä mutta neljä ulkoista
          lähdelinkkiä. (SEO_STRATEGIA.md §13.6) */}
      {!visa3 && <nav className="tn-seo-nav tn-seo-ssr" aria-label="Murupolku">
        <div className="tn-seo-in">
          <a href="/">Etusivu</a>
          <span aria-hidden="true"> / </span>
          <a href={hubHref}>{collectionLabel}</a>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{quiz.display_title ?? quiz.title}</span>
        </div>
      </nav>}
      {/* SEO-erä A9: BreadcrumbList + Quiz (henkilövisalle about: Person + sameAs Wikipedia) */}
      <JsonLd data={breadcrumbLd([{ name: "Etusivu", url: "/" }, { name: collectionLabel, url: hubHref }, { name: quiz.display_title ?? quiz.title }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: quiz.display_title ?? quiz.title,
          url: abs(visaTaiHenkiloHref(quiz, henkiloVisat)),
          description: quiz.teaser ?? quiz.description ?? undefined,
          inLanguage: "fi",
          isAccessibleForFree: true,
          numberOfQuestions: game.questions.length,
          ...(quiz.updated_at ? { dateModified: quiz.updated_at } : {}),
          about: celeb
            ? { "@type": "Person", name: celeb.name, ...(celeb.wikipedia_url ? { sameAs: celeb.wikipedia_url } : {}) }
            : { "@type": "Thing", name: collectionLabel },
          publisher: { "@type": "Organization", name: "Tietoniekka", url: abs("/") },
        }}
      />

      {!visa3 && paikka && (
        <section className="tn-seo-related tn-seo-ssr" data-tn-entry="visasivu:paikkakunta">
          <div className="tn-seo-in">
            <h2>{paikka.otsikko}</h2>
            <ul>
              {paikka.visat.map((v) => (
                <li key={v.id}>
                  <a href={v.href}>{v.title}</a>
                  <span> · {v.question_count} kysymystä</span>
                </li>
              ))}
            </ul>
            {paikka.kaikki && (
              <a className="tn-seo-hub" href={paikka.kaikki.href}>
                {paikka.kaikki.teksti} →
              </a>
            )}
          </div>
        </section>
      )}

      {relatedRows.length > 0 && (
        <section className="tn-seo-related tn-seo-ssr" data-tn-entry="visasivu:ristiinnosto">
          <div className="tn-seo-in">
            <h2>Pelaa myös näitä</h2>
            <ul>
              {relatedRows.map((r) => (
                <li key={r.id}>
                  <a href={relHref(r)}>{r.display_title ?? r.title}</a>
                  <span> · {r.question_count} kysymystä</span>
                </li>
              ))}
            </ul>
            <a className="tn-seo-hub" href={hubHref}>
              {collectionLabel} →
            </a>
          </div>
        </section>
      )}
    </>
  );
}

/** "Visassa mukana" (8.10.2026): henkilöt, jotka celebrity_related_quizzes liittää visaan (score > 0,
 *  score desc, enintään 6) → linkit heidän henkilösivuilleen. celebrities-RLS piilottaa henkilöt,
 *  joiden oma visa on luonnos, joten linkit osoittavat vain olemassa oleviin sivuihin. */
async function haeVisassaMukana(sb: NonNullable<ReturnType<typeof getSupabase>>, quizId: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: linkit } = await (sb as any)
    .from("celebrity_related_quizzes")
    .select("celebrity_id, score")
    .eq("quiz_id", quizId)
    .gt("score", 0)
    .order("score", { ascending: false })
    .limit(40);
  const idt = ((linkit ?? []) as Array<{ celebrity_id: string }>).map((l) => l.celebrity_id);
  if (!idt.length) return [];
  const { data: hlot } = await sb.from("celebrities").select("id, name, image_url").in("id", idt);
  const kartta = new Map(((hlot ?? []) as Array<{ id: string; name: string; image_url: string | null }>).map((h) => [h.id, h]));
  return idt
    .map((id) => kartta.get(id))
    .filter((h): h is { id: string; name: string; image_url: string | null } => !!h)
    .slice(0, 6)
    .map((h) => ({ name: h.name, href: henkiloHref(h.name), image_url: h.image_url }));
}
