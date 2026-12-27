// KOKOELMARUNKO — datakerros (runko §1 + §3, 19.10.2026). Hakee kokoelman visat, jakaa ne osioihin
// tagista (S3) ja laskee korttianatomian (S1) sekä katkaisun (S2). Komponentit vain piirtävät.
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { getSupabase } from "@/lib/supabase";
import { getCounts } from "@/lib/kokoelmaMaarat";
import { kokoelmanPelimuodot, type Pelimuoto } from "@/lib/pelimuodot";
import { naapurit, type KokoelmaKortti } from "./rekisteri";
import { lapsetNakyvissa } from "@/lib/lapset/data";
import { kokoelmanPaketti, type PakettiRivi } from "@/lib/visapaketit";
import { suosio } from "@/lib/suosio";
import { helsinginPaiva } from "@/lib/aika";
import type { Kokoelma, KokoelmaOsio, RunkoVisa } from "./tyypit";
import { euroviisutTila, luonnosAsiakas } from "./luonnokset";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { nostalgiaNakyvissa } from "@/lib/nostalgiaJulkaisu";

/** S2: ennen "Näytä kaikki" -nappia näkyy osion ensimmäinen kortti + tämä määrä (21.10.2026: kaikki kortit samaa
    A-kokoa → rivit täysiä: mobiili 2 × 3 = 6, tabletti 3 × 2 = 6, desktop 4 × 2 = 8 korttia). */
export const KATKAISU = { mobiili: 5, desktop: 7 } as const;

export type RunkoKortti = RunkoVisa & {
  /** A = kuva + teksti, C = listarivi. B on osion oma kenttä. */
  muoto: "A" | "C";
  /** Järjestysnumero osion ensimmäisen kortin jälkeen (1 = toinen kortti) — CSS-katkaisu (S2). */
  nro: number;
};

export type RunkoOsio = KokoelmaOsio & {
  b: RunkoVisa | null;
  kortit: RunkoKortti[];
  /** Julkaistujen visojen määrä osiossa. */
  maara: number;
  /** Piiloon jää vähintään yksi visa (näytetäänkö "Näytä kaikki" -nappi). */
  piilossaMobiili: number;
  piilossaDesktop: number;
};

export type RunkoData = {
  k: Kokoelma;
  osiot: RunkoOsio[];
  visoja: number;
  /** Heron Pelaa-nappi: palvelimella suosituin; selain vaihtaa palaavalle seuraavaan pelaamattomaan. */
  suosituin: { id: string; nimi: string; href: string } | null;
  jarjestys: Array<{ id: string; nimi: string; href: string }>;
  pelit: Pelimuoto[];
  lisaa: Array<KokoelmaKortti & { maara: number }>;
  /** Visapaketti, jonka teema on kokoelman nimi (Juhlat → joulupaketti kauden aikana); linkkikortti heron alle. */
  paketti?: PakettiRivi | null;
};

type Rivi = {
  id: string; slug: string | null; custom_slug: string | null; game_mode: string | null; title: string; display_title: string | null;
  genre: string | null; subcollection: string | null; category: string | null; suosio_90pv: number | null;
  question_count: number | null; section_tags: string[] | null; hero_image: string | null;
  hero_focal_x: number | null; hero_focal_y: number | null; target_age: string | null; published_at: string | null;
  collection: string | null;
};

/** Näkymätön katkaisukohta (U+200B) jokaisen yhdysmerkin jälkeen — vain renderöinnissä, data ennallaan.
 *  Safari ei katkaise yhdysmerkistä, kun otsikossa on word-break: keep-all (Heikki 19.10.2026:
 *  "HÄMÄHÄKKIMIES-ELOKUVAT" leikkautui iPhonessa). Koko lasketaan pisinSana:lla yhdysmerkin osista. */
/*  Vain yhdyssanan sisällä (kirjain ennen viivaa): "Uuno Turhapuro -elokuvat" ei saa jättää viivaa rivin loppuun. */
/*  Yli TAVUTUSRAJA-kirjaimiset sanat saavat tavuviivamahdollisuudet (U+00AD, tavuta) — muuten koko kutistui
    alle 11 px:n ("ulkomaalaisvahvistukset" 320 px:n kortissa, 19.10.2026). */
/*  UI-tekstit B10 (26.10.2026): sanaa ei enää kirjoiteta DOMiin isoilla kirjaimilla (versaali tulee CSS:stä).
    Isot kirjaimet näkyivät ruudunlukijalle, hakukoneelle ja kopioidussa tekstissä ("SUURIRUHTINASKUNNAN vuosisata");
    tavutuskohdat eivät riipu kirjainkoosta. versaali-parametri jää kutsujien yhteensopivuuden vuoksi. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
/*  2.11.2026: sitova v\u00E4li ajatusviivan eteen, jottei viiva j\u00E4\u00E4 rivin alkuun ("Veljekset / \u2013 lentopallomiehet"). */
export const katko = (t: string, versaali = false, raja = 14) =>
  t
    .replace(/ ([\u2013\u2014]) /g, "\u00A0$1 ")
    .replace(/(?<=\p{L})-(?=\p{L})/gu, "-\u200B")
    .replace(new RegExp(`\\p{L}{${raja + 1},}`, "gu"), (w) => tavuta(w));

/** Kysymysteksti: sana tavutetaan vasta, kun se ei mahdu riville 320 px:n puhelimessa (Heikki 27.12.2026). */
export const katkoKysymys = (t: string) => katko(t, false, 21);

/** Sanat, joita pidemmät tavutetaan; KORTTISÄÄNTÖ-koko lasketaan enintään tämän mittaisesta sanasta. */
export const TAVUTUSRAJA = 14;
/** Yleiset yhdyssanan alkuosat, pisin ensin. Johtimet (jalkapalloilija, suomalaisuus) eivät ole osan raja. */
const ALKUOSAT = new RegExp(`^(?:${[
  "ampumahiihto", "dinosaurus", "eduskunta", "elokuva", "erityis", "eteläkorealais", "euroviisu", "hampurilais", "hiekkamoottori", "hiihto", "hyväntekeväisyys",
  "irlantilais", "itsenäisyys", "jalkapallo", "joukkue", "joulu", "jälleenrakennus", "jääkiekko", "kansanedustaja", "kansallis", "kesä", "kiinteistö", "kilpa",
  "koripallo", "kosmetiikka", "kulttuuri", "kuukausi", "käsipallo", "lentopallo", "maailman", "maaottelu", "matkapuhelin", "moottoriurheilu", "musiikki", "olympia",
  "presidentin", "presidentti", "pudotuspeli", "pääministeri", "rangaistuspotku", "ravintola", "satelliitti", "sateenkaari", "sotakorvaus", "suomalais",
  "supersankari", "talvi", "teatteri", "toimitusjohtaja", "tulivuoren", "ulkomaalais", "uudenvuoden", "urheilu", "valtiovarain", "voitto", "vuotis", "yhdysvaltalais", "yliopisto",
].sort((x, y) => y.length - x.length).join("|")})(?!uu|il|in|([^aeiouyäöå])\\1)(?=\\p{L}{4})`, "iu");
const VOKAALI = /[aeiouyäöå]/i;
/** Suomen tavusääntö (yksinkertaistettu): tavuraja konsonantin eteen, kun konsonanttia seuraa vokaali
 *  ("ul-ko-maa-lais-vah-vis-tuk-set"). Vähintään 3 kirjainta tavuviivan kummallekin puolelle. */
export function tavuta(sana: string): string {
  /* Yhdyssana katkeaa ensin osien rajasta: "Talvi-klassikossa", ei "Talviklas-sikossa" (Heikki 27.12.2026). */
  const osa = ALKUOSAT.exec(sana)?.[0];
  if (osa) {
    const loppu = sana.slice(osa.length);
    return `${osa}\u00AD${loppu.length > TAVUTUSRAJA ? tavuta(loppu) : loppu}`;
  }
  const k = [...sana];
  let out = "";
  k.forEach((c, i) => {
    const raja = i >= 3 && k.length - i >= 3 && !VOKAALI.test(c) && VOKAALI.test(k[i + 1] ?? "") && /\p{L}/u.test(c);
    out += (raja ? "\u00AD" : "") + c;
  });
  return out;
}

/** Pisin sana (kirjaimia, enintään TAVUTUSRAJA) — KORTTISÄÄNTÖ-koon laskentaan. Yhdysmerkki erottaa osat. */
export const pisinSana = (t: string) =>
  Math.min(TAVUTUSRAJA, Math.max(4, ...t.split(/[\s–—-]+/).map((w) => w.replace(/[^\p{L}\d]/gu, "").length)));

/** Sivun oma tietolähde (Kuvavisat: kuvavisaluokat ja niiden muunnelmat), kun kohteet eivät ole quiz_cards-rivejä. */
export type UlkoinenKohde = { tagit: string[]; visa: RunkoVisa; /** quizzes.collection (osion kokoelmat-rajaus). */ kokoelma?: string | null; /** Henkilön laji (jaakiekko), kun kohde on henkilö. */ laji?: string | null };

export async function haeRunkoData(k: Kokoelma, ulkoiset?: UlkoinenKohde[]): Promise<RunkoData | null> {
  const sb = getSupabase();
  if (!sb) return null;
  if (ulkoiset) {
    const [maarat, paketti] = await Promise.all([getCounts(), kokoelmanPaketti(k)]);
    return { ...kokoa(k, ulkoiset, maarat), paketti };
  }
  /* Esikatselussa luonnoskokoelman visat suoraan quizzes-taulusta (quiz_cards näyttää vain julkaistut). */
  const palvelu = k.luonnoksetEsikatselussa ? luonnosAsiakas() : null;
  const KENTAT = "id, slug, custom_slug, game_mode, title, display_title, genre, subcollection, category, section_tags, hero_image, hero_focal_x, hero_focal_y, target_age, published_at, collection";
  let q = palvelu
    ? palvelu.from("quizzes").select(`${KENTAT}, questions(count)`).in("status", ["published", "draft"])
    : sb.from("quiz_cards" as never).select(`${KENTAT}, suosio_90pv, question_count`);
  if (k.haku.collection) q = q.eq("collection", k.haku.collection);
  if (k.haku.category) q = q.eq("category", k.haku.category);
  if (k.haku.sectionTags) {
    /* Osiossa nimetty visa kuuluu mukaan, vaikka sillä ei ole kokoelman tagia. */
    const tagit = k.sections.flatMap((s) => s.tagit ?? [s.slug]);
    const nimetyt = k.sections.flatMap((s) => s.visat ?? []);
    q = nimetyt.length ? q.or(`section_tags.ov.{${tagit.join(",")}},slug.in.(${nimetyt.join(",")})`) : q.overlaps("section_tags", tagit);
  }
  const [{ data }, maarat, paketti, euro] = await Promise.all([q, getCounts(), kokoelmanPaketti(k), euroviisutTila()]);
  const lapsetMukaan = k.lapset && lapsetNakyvissa();
  type Raaka = Rivi & { questions?: Array<{ count: number }> };
  const rivit = ((data ?? []) as unknown as Raaka[])
    .map((r) => (palvelu ? { ...r, suosio_90pv: 0, question_count: r.questions?.[0]?.count ?? null } : r))
    .filter((r) => lapsetMukaan || (r.target_age !== "4-7" && r.target_age !== "8-12"));
  /* Henkilövisan kortti ilman omaa kuvaa → henkilön kuva (Euroviisut: artistiosio, 28.11.2026). */
  const henkiloKuvat = new Map<string, string>();
  if (k.henkilokuvaVaraksi) {
    const ilman = rivit.filter((r) => !(r.slug && k.korttikuva?.(r.slug)) && !r.hero_image).map((r) => r.id);
    if (ilman.length) {
      const { data: c } = await sb.from("celebrities").select("trivia_quiz_id, image_url").in("trivia_quiz_id", ilman);
      for (const x of (c ?? []) as Array<{ trivia_quiz_id: string | null; image_url: string | null }>) {
        const kuva = henkiloKuva(x.image_url);
        if (x.trivia_quiz_id && kuva) henkiloKuvat.set(x.trivia_quiz_id, kuva);
      }
    }
  }
  /* Euroviisut V7-tiilinä (Musiikki) ja määrä vain, kun sivu on auki (esikatselu tai julkaistu). */
  maarat.euroviisut = euro.maara;
  const auki = [...(euro.auki ? ["euroviisut"] : []), ...(nostalgiaNakyvissa() ? ["nostalgia"] : [])];

  const hv = await haeHenkiloVisat();
  const visa = (r: Rivi): RunkoVisa => {
    const kuva0 = (r.slug && k.korttikuva?.(r.slug)) || r.hero_image || henkiloKuvat.get(r.id) || null;
    const kuva = kuva0 && k.kuvaKevyt ? k.kuvaKevyt(kuva0) : kuva0;
    const metaOsat = [k.metarivi?.(r) ?? ""];
    /* Heikin päätös 19.10.2026: kysymysmäärä vain, kun se poikkeaa kymmenestä. Vaikeustasoa ei koskaan. */
    const lapsille = r.target_age === "4-7" || r.target_age === "8-12";
    if (lapsille) metaOsat.unshift(`Lapsille ${r.target_age!.replace("-", "–")} v.`);
    if (r.question_count && r.question_count !== 10) metaOsat.push(`${r.question_count} kysymystä`);
    return {
      id: r.id,
      slug: r.slug ?? "",
      nimi: r.display_title ?? r.title,
      href: visaTaiHenkiloHref(r, hv),
      kuva,
      kuvaPos: henkiloKuvat.has(r.id) && !r.hero_image
        ? "50% 22%"
        : r.slug && k.korttikuva?.(r.slug)
        ? k.korttikuvaPos?.(r.slug)
        : r.hero_image && r.hero_focal_x != null
          ? `${Math.round(Number(r.hero_focal_x) * 100)}% ${Math.round(Number(r.hero_focal_y ?? 0.5) * 100)}%`
          : undefined,
      meta: metaOsat.filter(Boolean).join(" · "),
      playCount: r.suosio_90pv ?? 0,
      julkaistu: r.published_at,
      lapsille,
    };
  };

  return { ...kokoa(k, rivit.map((r) => ({ tagit: r.section_tags ?? [], visa: visa(r), kokoelma: r.collection })), maarat, auki), paketti };
}

/** Heron Pelaa-napin visa (Heikki 14.11.2026): vaihtuu päivittäin (Suomen aika), sama kaikille saman päivän aikana.
    Ehdokkaina kuvalliset visat (ellei kuvallisia ole). Aiemmin nappi näytti suosituimman, mutta suosioraja (5 selainta /
    90 pv) ei täyttynyt useimmissa kokoelmissa, joten nappi jäi pysyvästi sivun ensimmäiseen visaan (Urheilu: Joensuun
    Kataja). Kokoelman slug sekoittaa järjestyksen, ettei kaikilla sivuilla nosteta samana päivänä n:ttä visaa.
    Juhlat ohittaa tämän sivullaan (lähimmän juhlan visa). Palaavalle pelaajalle selain valitsee seuraavan pelaamattoman. */
function paivanNosto<T extends { id: string; kuva?: string | null }>(slug: string, visat: T[]): T | null {
  const kuvalliset = visat.filter((v) => v.kuva);
  const ehdokkaat = kuvalliset.length ? kuvalliset : visat;
  if (!ehdokkaat.length) return null;
  const { iso } = helsinginPaiva();
  const paiva = Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  /* Askel 7 (alkuluku): peräkkäiset päivät eivät osu saman osion vierekkäisiin visoihin, kun ehdokkaita ei ole 7:n monikertaa. */
  const askel = ehdokkaat.length % 7 === 0 ? 1 : 7;
  return ehdokkaat[(h + paiva * askel) % ehdokkaat.length];
}

/** Osiot, korttianatomia (S1), katkaisu (S2) ja hero/V6/V7-data kohteista. */
function kokoa(k: Kokoelma, kohteet: UlkoinenKohde[], maarat: Record<string, number>, auki: string[] = []): RunkoData {
  const nahty = new Set<string>();
  /* Osion jäsenyys: pois-lista ensin, nimetty visa aina (myös kokoelmarajauksen ohi: Nostalgian Pikku Kakkonen
     Näin me elimme -osioon, Heikki 10.12.2026), muuten tagi ja kokoelmarajaus (Nostalgia). */
  const jasen = (s: KokoelmaOsio, r: UlkoinenKohde) => {
    if (r.visa.slug && s.pois?.includes(r.visa.slug)) return false;
    if (r.visa.slug && s.visat?.includes(r.visa.slug)) return true;
    return (s.tagit ?? [s.slug]).some((t) => r.tagit.includes(t)) && (!s.kokoelmat || s.kokoelmat.includes(r.kokoelma ?? ""));
  };
  /* Pienet osiot yhteen (Nostalgia 9.12.2026): osiot, joissa on 1..min-1 visaa, yhdistetään viimeiseksi osioksi. */
  let osioLista = k.sections;
  if (k.pienetOsiotYhteen) {
    const { min, slug, title } = k.pienetOsiotYhteen;
    const pienet = k.sections.filter((s) => { const n = kohteet.filter((r) => jasen(s, r)).length; return n > 0 && n < min; });
    if (pienet.length) {
      osioLista = [
        ...k.sections.filter((s) => !pienet.includes(s)),
        { slug, title, tagit: [...new Set(pienet.flatMap((s) => s.tagit ?? [s.slug]))], kokoelmat: pienet.flatMap((s) => s.kokoelmat ?? []) },
      ];
    }
  }
  const osiot: RunkoOsio[] = osioLista
    .map((s) => {
      let vs = kohteet
        .filter((r) => jasen(s, r))
        /* uniikitOsiot: visa vain ensimmäisessä osiossa, johon se kuuluu (osioiden järjestys ratkaisee). */
        .filter((r) => !k.uniikitOsiot || (!nahty.has(r.visa.id) && (nahty.add(r.visa.id), true)))
        .map((r) => r.visa)
        .sort((a, b) =>
          k.jarjestys === "aika"
            ? (a.julkaistu ?? "").localeCompare(b.julkaistu ?? "")
            : suosio(b.playCount) - suosio(a.playCount) || a.nimi.localeCompare(b.nimi, "fi"),
        );
      if (s.jarjestys?.length) {
        const paikka = (slug: string | null | undefined) => {
          const i = slug ? s.jarjestys!.indexOf(slug) : -1;
          return i < 0 ? Number.MAX_SAFE_INTEGER : i;
        };
        vs = vs.map((v, i) => ({ v, i })).sort((a, b) => paikka(a.v.slug) - paikka(b.v.slug) || a.i - b.i).map((x) => x.v);
      }
      const fi = s.featured ? vs.findIndex((v) => v.slug === s.featured) : -1;
      if (fi > 0) vs = [vs[fi], ...vs.slice(0, fi), ...vs.slice(fi + 1)];
      /* S1: ensimmäinen (tai nostettu) on osion ensimmäinen kortti (b), jos sillä on kuva. Piirretään samana A-korttina
         kuin muut (21.10.2026, leveä B-kortti poistettu). */
      const b = vs[0]?.kuva || (vs[0] && k.korttiIlmanKuvaa) ? vs[0] : null;
      const loput = b ? vs.slice(1) : vs;
      /* S1 (Heikki 21.10.2026): jokainen kuvallinen visa on kortti (A), myös 9. visasta alkaen ja vaikka kuvallisia
         olisi vain kaksi (Pohjois-Suomi: Oulu ja Rovaniemi vierekkäin) — "Näytä kaikki" avaa kokonaiset kortit.
         C-rivi vain kuvattomalle visalle. */
      const kortit: RunkoKortti[] = loput.map((v, i) => ({ ...v, muoto: v.kuva || k.korttiIlmanKuvaa ? "A" : "C", nro: i + 1 }));
      return {
        ...s,
        b,
        kortit,
        maara: vs.length,
        piilossaMobiili: Math.max(0, kortit.length - KATKAISU.mobiili),
        piilossaDesktop: Math.max(0, kortit.length - KATKAISU.desktop),
      };
    })
    /* S3: osio ilman julkaistuja visoja piilotetaan sivulta ja chipeistä. */
    .filter((o) => o.maara > 0);

  const kaikki = osiot.flatMap((o) => [...(o.b ? [o.b] : []), ...o.kortit]);
  const uniikit = [...new Map(kaikki.map((v) => [v.id, v])).values()];
  const top = (k.ctaVisa ? uniikit.find((v) => v.slug === k.ctaVisa) : undefined) ?? paivanNosto(k.slug, uniikit);

  return {
    k,
    osiot,
    visoja: uniikit.length,
    suosituin: top ? { id: top.id, nimi: top.nimi, href: top.href } : null,
    jarjestys: uniikit.map((v) => ({ id: v.id, nimi: v.nimi, href: v.href })),
    pelit: kokoelmanPelimuodot(k.slug),
    lisaa: naapurit(k.slug, k.related, auki).map((n) => ({ ...n, maara: maarat[n.slug] ?? 0 })),
  };
}
