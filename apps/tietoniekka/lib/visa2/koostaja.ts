// VISASIVU 2.0 — AUTOMAATTINEN KOOSTAJA (Heikki 22.12.2026: Musiikki ja TV kokonaan + jouluvisat). Valitsee visasivun
// alaosan sisällön ilman käsityötä:
//   Samasta aiheesta  saman osion visat; vähintään SUOSIO_RAJA pelaajan visat suosion mukaan (quiz_cards.suosio_90pv,
//                     tunnin välimuisti), loput viikoittain ja sivuittain vaihtuvassa järjestyksessä
//   Päivän visa, Kumpi?-kysymys, väitteet ja Järjestä-rivi vaihtuvat päivittäin (lib/visa2/data.ts)
//   Kuvapeli, toinen pelimuoto ja toisen kokoelman nosto vaihtuvat viikoittain, eri sivuilla eri järjestyksessä
//   Joulukausi        joulun pelit ja uudenvuoden visa; 27.12. alkaen uusivuosi ja 2.1. alkaen loppiainen ensimmäisenä
// Käsin tehty asetus (VISASIVU2, pilotti.ts) voittaa aina automaation. Uusi kokoelma = lisää avain AIHEET-tauluun.
import { cache } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { siemen } from "@/lib/jarjesta/siemen";
import { JOULUKAUSI, UUSIVUOSI_ALKAEN } from "@/lib/jouluJulkaisu";
import { onJouluvisa } from "@/lib/joulupelit";
import { kaudella } from "@/lib/kausi";
import { musiikkiImg } from "@/lib/musiikki";
import { paivaNumero } from "@/lib/luonto2/kausi";
import { getSupabaseListat } from "@/lib/supabase";
import { suosio } from "@/lib/suosio";
import { VISASIVU2, type Visa2 } from "./pilotti";

type Kortti = {
  slug: string | null; collection: string | null; section_tags: string[] | null; subcollection: string | null; kausi: string | null;
  target_age: string | null; game_mode: string | null; suosio_90pv: number | null;
};
export type KoostajanVisa = { slug: string | null; collection: string | null; section_tags?: string[] | null; subcollection?: string | null; kausi?: string | null };

const TUPLA_MUSIIKKI: Visa2["linkki"] = { tunnus: "Tupla tai kuitti", nimi: "Musiikki", href: "/peli/tupla-tai-kuitti/musiikki", kuva: "/20/tupla/ikoni-vinyyli.webp", cta: "Pelaa", ikoni: true };
const TUPLA_TV: Visa2["linkki"] = { tunnus: "Tupla tai kuitti", nimi: "TV ja suoratoisto", href: "/peli/tupla-tai-kuitti/tv-ja-suoratoisto", kuva: "/20/tupla/ikoni-popcorn.webp", cta: "Pelaa", ikoni: true };
const SARJAT: Visa2["toinen"] = { jarjesta: "nostalgia-tv-sarjat", kysymys: "Laita sarjat vanhimmasta uusimpaan" };
const TAPAHTUMAT: Visa2["toinen"] = { jarjesta: "nostalgia-80-ja-90-luvun-suomi", kysymys: "Mikä tapahtui ensin?" };
const EV_VOITTAJAT: Visa2["toinen"] = { jarjesta: "euroviisut-voittajat", kysymys: "Laita voittajat vanhimmasta uusimpaan" };

type Aihe = Pick<Visa2, "kumpi" | "kumpiAiheet" | "linkki"> & { toiset: Visa2["toinen"][] };
const AIHEET: Record<string, Aihe> = {
  musiikki: { kumpi: "musiikki", linkki: TUPLA_MUSIIKKI, toiset: [TAPAHTUMAT, "kaksi-totta"] },
  euroviisut: { kumpi: "euroviisut", linkki: TUPLA_MUSIIKKI, toiset: [EV_VOITTAJAT] },
  /* TV:llä ei ole omaa Kumpi?-teemaa: Nostalgiasta vain sarjat ja elokuvat. */
  tv: { kumpi: "nostalgia", kumpiAiheet: ["tv_start_year", "film_year"], linkki: TUPLA_TV, toiset: [SARJAT, "kaksi-totta", TAPAHTUMAT] },
};

const KUVAPELIT: Visa2["kuvapeli"][] = [
  { laji: "elaimet", muoto: "lahelta" }, { laji: "linnut", muoto: "tunnista" }, { laji: "liput", muoto: "tunnista" },
  { laji: "elaimet", muoto: "sprintti" }, { laji: "kasvit", muoto: "tunnista" },
];

/** Toisen kokoelman nostot: toimituksen hyväksymät visat, joiden ensimmäiseen kysymykseen kuka tahansa voi vastata. */
const YLLATYKSET: Array<{ slug: string; savy: string; kokoelma: string }> = [
  { slug: "maailman-suurimmat-jarvet", savy: "vesi", kokoelma: "matkakohteet" },
  { slug: "karhu-suomen-metsien-kuningas", savy: "metsa", kokoelma: "luonto" },
  { slug: "simpsonit-visa-tunnetko-springfieldin-perheen", savy: "siivet", kokoelma: "tv" },
  { slug: "suomen-elaimet-visa", savy: "metsa", kokoelma: "luonto" },
  { slug: "suomen-presidentit-visa", savy: "talvi", kokoelma: "historia" },
  { slug: "maailman-korkeimmat-rakennukset-visa", savy: "vesi", kokoelma: "matkakohteet" },
  { slug: "kehosi-katketyt-kummallisuudet", savy: "siivet", kokoelma: "yleistieto" },
  { slug: "suomalaisen-kirjallisuuden-klassikot", savy: "metsa", kokoelma: "kulttuuri" },
];

const UUSIVUOSI = "uudenvuoden-taiat-ja-lupaukset-visa";
const LOPPIAINEN = "loppiainen-ja-nuutinpaiva-visa";
const LOPPIAINEN_ALKAEN = "2027-01-02";

/** Artistikuvat, joiden heron reunassa on sumennettu jatke: visasivulla kokoelmakortin oma rajaus (640 × 360). */
const EI_JATKETTA = new Set([
  "abba-tietovisa", "bad-bunny-visa-tunnetko-latinotahden", "behm-visa-hei-rakas", "bob-marley-reggaen-legenda", "ed-sheeran-visa-tunnetko-lauluntekijan",
  "euroviisut-kautta-aikojen", "j-balvin-visa-tunnetko-reggaetontahden", "nylon-beat-visa-vuosikymmenen-hitit", "popeda-visa-manserock",
  "the-weeknd-visa-tunnetko-rnb-tahden", "travis-scott-visa-tunnetko-rap-tahden", "visa-mo5e4rgk",
]);
const artistikuva = (slug: string) =>
  EI_JATKETTA.has(slug) ? undefined : slug === "kari-tapio-visa-iskelmalegenda" ? `/20/musiikki/k/${slug}.webp` : musiikkiImg(slug) ?? undefined;

/** Aloituskuvan pystykohta (0 = yläreuna), kun puhelimen matala kuvakaista leikkaisi kasvot. Katsottu käsin 22.12.2026. */
const KUVAN_Y: Record<string, number> = {
  "elastinen-visa-suomirapin-pioneeri": 0.7, "kari-tapio-visa-iskelmalegenda": 0.65, "euroviisut-tosifaneille": 0.8, "coldplay-visa-tunnetko-yhtyeen": 0.05,
  "antti-tuisku-visa-peto-on-irti": 0.05, "taylor-swift-visa-tunnetko-supertahden": 0.6, "juice-wrld-visa-tunnetko-tahden": 0.45,
  "ulkomaiset-tv-sarjat-joita-suomi-katsoi": 0.7, "joulupukki-visa": 0.12,
};

const haeKortit = cache(async (kokoelma: string): Promise<Kortti[]> => {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const { data } = await sb.from("quiz_cards" as never).select("slug, collection, section_tags, subcollection, kausi, target_age, game_mode, suosio_90pv").eq("collection", kokoelma).order("id");
  return (data ?? []) as unknown as Kortti[];
});

const luku = (s: string) => siemen(s)();
const perhe = (t: string) => t.split("-")[0];

/** Läheisyys: yhteinen osio 4, sama osioperhe (euroviisut-*) 3, sama kotimaisuus 1, sama kausi (kesä) 2. */
function laheisyys(v: KoostajanVisa, k: Kortti): number {
  const omat = (v.section_tags ?? []).filter((t) => t !== "nostalgia"), sen = (k.section_tags ?? []).filter((t) => t !== "nostalgia");
  let p = 0;
  if (omat.some((t) => sen.includes(t))) p += 4;
  else if (omat.some((t) => t.startsWith("euroviisut-") && sen.some((s) => perhe(s) === perhe(t)))) p += 3;
  if ((v.section_tags ?? []).includes("nostalgia") && (k.section_tags ?? []).includes("nostalgia")) p += omat.length ? 1 : 4;
  if (v.subcollection && v.subcollection === k.subcollection) p += 1;
  if (v.kausi && v.kausi !== "ympari_vuoden" && v.kausi === k.kausi) p += 2;
  return p;
}

const MAARA = 4;
async function lahivisat(v: KoostajanVisa, viikko: number): Promise<string[]> {
  const lasten = (k: Kortti) => k.target_age === "4-7" || k.target_age === "8-12";
  return (await haeKortit(v.collection!))
    .filter((k) => k.slug && k.slug !== v.slug && k.game_mode !== "mega" && !lasten(k))
    .map((k) => ({ slug: k.slug!, l: laheisyys(v, k), s: suosio(k.suosio_90pv ?? 0), r: luku(`${v.slug}|${k.slug}|${viikko}`) }))
    .sort((a, b) => b.l - a.l || b.s - a.s || a.r - b.r)
    .slice(0, MAARA).map((k) => k.slug);
}

/** Visasivun alaosan asetus, tai null = visa käyttää tavallista visasivua. */
export async function koosta(v: KoostajanVisa): Promise<Visa2 | null> {
  const a = await valitse(v);
  return a && { ...a, kuvaY: KUVAN_Y[v.slug ?? ""] };
}

async function valitse(v: KoostajanVisa): Promise<Visa2 | null> {
  if (!v.slug) return null;
  if (Object.hasOwn(VISASIVU2, v.slug)) return VISASIVU2[v.slug];
  const { iso } = helsinginPaiva();
  const viikko = Math.floor(paivaNumero(iso) / 7);
  const vuoro = <T,>(lista: T[], mika: string) => lista[(Math.floor(luku(`${v.slug}|${mika}`) * lista.length) + viikko) % lista.length];
  const nostot = YLLATYKSET.filter((y) => y.kokoelma !== v.collection);
  const eka = vuoro(nostot, "yllatys");
  const yllatys = [eka, nostot[(nostot.indexOf(eka) + 1) % nostot.length]].map(({ slug, savy }) => ({ slug, savy }));
  const kuvapeli = vuoro(KUVAPELIT, "kuvapeli");

  if (v.collection === "juhlat") {
    if (!onJouluvisa(v.slug) || !kaudella(JOULUKAUSI, iso)) return null;
    const muut = await lahivisat({ ...v, section_tags: ["joulu"] }, viikko);
    const uusivuosi = iso >= UUSIVUOSI_ALKAEN;
    const karki = iso >= LOPPIAINEN_ALKAEN ? [LOPPIAINEN, UUSIVUOSI] : uusivuosi ? [UUSIVUOSI] : [];
    return {
      lahi: [...new Set([...karki, ...muut])].filter((s) => s !== v.slug).slice(0, MAARA),
      /* Lucian oma kuva näyttää kynttiläkruunun = 1. kysymyksen vastaus. */
      kuva: v.slug === "lucian-paiva-visa" ? "/20/juhlat/adventti-800.webp" : undefined,
      kumpi: "joulu", joulu: true, kuvapeli, toinen: "kaksi-totta",
      linkki: uusivuosi
        ? { tunnus: "Järjestä", nimi: "Missä vuosi vaihtuu ensin?", href: "/peli/jarjesta/uusi-vuosi-alkaa?aloita=1", kuva: "/20/juhlat/uusivuosi-800.webp", cta: "Pelaa" }
        : { tunnus: "Järjestä", nimi: "Joulun laulut", href: "/peli/jarjesta/joululaulut?aloita=1", kuva: "/20/juhlat/joulun-klassikot-800.webp", cta: "Pelaa" },
      /* Ennen 27.12. uudenvuoden visa on leveä nosto, sen jälkeen se on jo ensimmäisenä. */
      yllatys: uusivuosi || v.slug === UUSIVUOSI ? yllatys : [{ slug: UUSIVUOSI, savy: "talvi" }, ...yllatys],
    };
  }

  const aihe = v.collection === "musiikki" && (v.section_tags ?? []).some((t) => t.startsWith("euroviisut-") && t !== "euroviisut-artistit")
    ? AIHEET.euroviisut : Object.hasOwn(AIHEET, v.collection ?? "") ? AIHEET[v.collection!] : null;
  if (!aihe) return null;
  return {
    lahi: await lahivisat(v, viikko), kumpi: aihe.kumpi, kumpiAiheet: aihe.kumpiAiheet, linkki: aihe.linkki, toinen: vuoro(aihe.toiset, "toinen"), kuvapeli, yllatys,
    kuva: v.collection === "musiikki" ? artistikuva(v.slug) : undefined,
  };
}
