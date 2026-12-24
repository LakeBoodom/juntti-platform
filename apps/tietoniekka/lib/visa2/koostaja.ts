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
import { KL_SIVU } from "@/lib/kuntaliitos";
import { KAUPUNKIREITIT, kaupunginSiemen } from "@/lib/kuntaliitos/kaupunkireitit";
import { kaudella } from "@/lib/kausi";
import { musiikkiImg } from "@/lib/musiikki";
import { paivaNumero } from "@/lib/luonto2/kausi";
import { getSupabaseListat } from "@/lib/supabase";
import { suosio } from "@/lib/suosio";
import { VISASIVU2, type Nosto, type Visa2 } from "./pilotti";
import { haeKoukut } from "./tiesitko";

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

/* `lisa` = muiden kokoelmien visat, jotka täydentävät pientä kokoelmaa. */
type Aihe = Pick<Visa2, "kumpi" | "kumpiAiheet" | "linkki"> & { toiset: Visa2["toinen"][]; lisa?: string[] };
const MIKA_MAA_EV: Visa2["linkki"] = { tunnus: "Euroviisut", nimi: "Mikä maa?", href: "/peli/mika-maa/euroviisut", kuva: "/20/mika-maa/tunnus.webp", cta: "Pelaa" };
const VAALIPIIRIKETJU: Visa2["linkki"] = { tunnus: "Eduskunta", nimi: "Vaalipiiri\u00ADketju", href: "/peli/vaalipiiriketju", kuva: "/20/vaalit/vaalipiiriketju-kortti.webp", cta: "Pelaa" };
const AIHEET: Record<string, Aihe> = {
  musiikki: { kumpi: "musiikki", linkki: TUPLA_MUSIIKKI, toiset: [TAPAHTUMAT, "kaksi-totta"] },
  euroviisut: { kumpi: "euroviisut", linkki: MIKA_MAA_EV, toiset: [EV_VOITTAJAT, "kaksi-totta-euroviisut"] },
  /* Eduskuntavaalit 18.4.2027 (Heikki 22.12.2026). */
  vaalit: { kumpi: "politiikka", linkki: VAALIPIIRIKETJU, lisa: ["suomen-presidentit-visa", "kekkosen-suomi-kylma-sota-idansuhteet"],
    toiset: [{ jarjesta: "puolueet-ika", kysymys: "Laita puolueet vanhimmasta nuorimpaan" }, { jarjesta: "paaministerit", kysymys: "Kuka oli pääministerinä ensin?" }, { jarjesta: "vaalipiirit-paikat", kysymys: "Mistä valitaan eniten kansanedustajia?" }] },
  /* Nostalgiasta vain sarjat ja elokuvat. TV:llä on 24.12.2026 alkaen oma teema tv-sarjat: vaihto vasta, kun visasivujen
     vertailujakso on katsottu (29.12.), jotta sisältö ei muutu kesken mittauksen. */
  tv: { kumpi: "nostalgia", kumpiAiheet: ["tv_start_year", "film_year"], linkki: TUPLA_TV, toiset: [SARJAT, "kaksi-totta", TAPAHTUMAT] },
};

const tupla = (nimi: string, slug: string, ikoni: string): Visa2["linkki"] =>
  ({ tunnus: "Tupla tai kuitti", nimi, href: `/peli/tupla-tai-kuitti/${slug}`, kuva: `/20/tupla/ikoni-${ikoni}.webp`, cta: "Pelaa", ikoni: true });
const TUPLA_LIIGA = tupla("Jääkiekko", "sm-liiga", "kiekko"), TUPLA_HISTORIA = tupla("Historia", "historia", "kolikko");
const OLYMPIA = ["oly_golds", "oly_medals", "oly_games", "wch_golds", "wch_medals"];
const jarjesta = (pakka: string, kysymys: string): Visa2["toinen"] => ({ jarjesta: pakka, kysymys });

/** 30 päivän pelatuimmat visat muista kokoelmista (Heikki 22.12.2026). Kokoelmien muut visat pitävät tavallisen visasivun:
 *  ne ovat vertailuryhmä, kunnes luvut on katsottu (29.12.). `lahi` käsin, kun kokoelman tagit eivät kerro läheisyyttä. */
type Oma = Aihe & { lahi?: string[] };
const LUONTO: Oma = { kumpi: "luonto", linkki: tupla("Luonto", "luonto", "kapy"), toiset: [jarjesta("jarvet-pinta-ala", "Laita järvet suurimmasta pienimpään"), "kaksi-totta"] };
/** Kaupungin oma Kuntaliitos-reitti (Heikki 22.12.2026). `lahi` käsin: kortissa on kuva ja 1. kysymys, joten mukana vain
 *  kaupungit, joiden kuva ja kysymys eivät ole eri rakennuksista (esim. Tampereella tuomiokirkko ja Näsinneula → ei).
 *  Karttakuva on tallennettu osoitteesta /og/reitti/kuntaliitos/leve?reitti=kaupunki-<slug>: tee uusi, jos reitti vaihtuu. */
const kaupunki = (slug: string, lahi: string[]): Oma => ({
  kumpi: "suomi", lahi, toiset: [jarjesta("kaupungit-asukasluku", "Laita kaupungit suurimmasta pienimpään")],
  linkki: { tunnus: "Kuntaliitos", nimi: KAUPUNKIREITIT[slug].otsikko, href: `${KL_SIVU}?reitti=${kaupunginSiemen(slug)}`, kuva: `/20/kuntaliitos/reitti-${slug}.webp`, cta: "Pelaa", leva: true },
});
const HISTORIA: Oma = { kumpi: "suomen-historia", linkki: TUPLA_HISTORIA, toiset: [TAPAHTUMAT] };
const URHEILU: Oma = { kumpi: "urheilu", kumpiAiheet: OLYMPIA, linkki: TUPLA_LIIGA, toiset: ["kaksi-totta"] };
const MUUSIKKO: Oma = { ...AIHEET.musiikki, toiset: [TAPAHTUMAT] };
const YKSITTAISET: Record<string, Oma> = {
  "jalkapallon-mm-kisat-2026": { ...URHEILU, lahi: ["mm-finaalit-jalkapallo", "espanja-la-roja-jalkapallomaajoukkue", "brasilian-maajoukkue-jalkapallo", "suomalaiset-valioliigassa-sisu-visa"],
    linkki: { tunnus: "Megavisa", nimi: "Valioliiga", href: "/peli?mega=valioliiga-megavisa", kuva: "/20/tupla/ikoni-pallo.webp", cta: "Pelaa", ikoni: true } },
  "karpat-tietovisa-legendat": { kumpi: "liiga", linkki: TUPLA_LIIGA, toiset: ["kaksi-totta"] },
  "ampumahiihdon-legendat-visa": URHEILU,
  "salibandyn-tahdet-ja-legendat": URHEILU,
  "formula-1-tiedatko-f1n-perusteet": { kumpi: "urheilu", kumpiAiheet: ["f1_titles", "f1_wins", "f1_poles"], toiset: ["kaksi-totta"],
    lahi: ["formula1-suomalaiset", "rallin-mm-sarja-historia-huippuhetket-visa", "suomen-mm-ralli-jyvaskyla"], linkki: VISASIVU2["rallin-mm-sarja-historia-huippuhetket-visa"].linkki },
  "suomen-suot-visa": LUONTO, "suomen-suurpedot-visa-tunnetko-huippupedot": LUONTO, "suomen-kalat-visa": LUONTO,
  "helsinki-stadin-kovat-pahkinat": kaupunki("helsinki", ["espoo-viiden-keskustan-kaupunki", "vantaa-kehakolmosen-kuningaskunta", "porvoo-punaiset-aitat-historia-visa", "nurmijarvi-kirjallinen-kunta-visa"]),
  "espoo-viiden-keskustan-kaupunki": kaupunki("espoo", ["helsinki-stadin-kovat-pahkinat", "vantaa-kehakolmosen-kuningaskunta", "nurmijarvi-kirjallinen-kunta-visa", "porvoo-punaiset-aitat-historia-visa"]),
  "oulu-tervan-tuoksua-merikosken-kohinaa": kaupunki("oulu", ["kajaani-linnanraunioiden-ja-koskien-kaupunki-visa", "kokkola-keski-pohjanmaan-satamakaupunki-visa", "ruka-tunturi-kosket-ja-tarinat", "levi-tunturikeskus-visa"]),
  "kouvola-visa-raiteiden-risteyksessa": kaupunki("kouvola", ["imatra-vuoksen-varren-kaupunki-ja-sen-tarinat-visa", "lappeenranta-rajakaupungin-salat", "lahti-suomen-chicagon-salaisuudet", "porvoo-punaiset-aitat-historia-visa"]),
  "kekkosen-suomi-kylma-sota-idansuhteet": HISTORIA, "suomen-presidentit-visa": { ...HISTORIA, lahi: ["mannerheim-visa", "kekkosen-suomi-kylma-sota-idansuhteet", "talvisota-visa", "lapin-sota-aseveljet-vastakkain"] },
  "suomalaiset-mainosklassikot": { kumpi: "nostalgia", kumpiAiheet: ["tv_start_year", "film_year"], linkki: TUPLA_TV, toiset: [SARJAT], lahi: ["tv-visailujen-kulta-aika", "suomi-1980-luvulla", "90-luvun-suomi-arki-ja-ilmiot", "pikku-kakkonen-ja-lapsuuden-tv"] },
  "juice-leskinen-riimien-virtuoosi": { ...MUUSIKKO, lahi: ["suomirock-80-luvulla", "eppu-normaali-tietovisa", "popeda-visa-manserock", "ismo-alanko-suomirockin-uudistaja"] },
  "isac-elliot-teini-idolista-poptahdeksi": { ...MUUSIKKO, lahi: ["robin-visa-frontside-ollie", "cheek-visa-valot-sammuu", "sanni-visa-prinsessoja-astronautteja", "jenni-vartiainen-visa-hittien-takana"] },
  "elvis-presley-rekankuljettajasta-rock-and-rollin-kuninkaaksi": { ...MUUSIKKO, lahi: ["abba-tietovisa", "paul-mccartney-legenda-tunnetuksi", "olavi-virta-tangon-kuningas", "bob-marley-reggaen-legenda"] },
  "antti-niemi-stanley-cupin-suomalainen": { kumpi: "suomikiekon-legendat", linkki: TUPLA_LIIGA, toiset: ["kaksi-totta"], lahi: ["suomalaiset-nhl-ennatykset", "teemu-selanne-suomalainen-salama", "suomalaiset-nhl-kuriositeetit", "aleksander-barkov-nhl-suomalainen"] },
};

export const KUVAPELIT: Visa2["kuvapeli"][] = [
  { laji: "elaimet", muoto: "lahelta" }, { laji: "linnut", muoto: "tunnista" }, { laji: "liput", muoto: "tunnista" },
  { laji: "elaimet", muoto: "sprintti" }, { laji: "kasvit", muoto: "tunnista" },
];

/** Varalista, jos Tiesitkö?-kysymyksiä (tiesitko.ts) ei saada: visat, joiden ensimmäiseen kysymykseen kuka tahansa voi vastata. */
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
  else if (omat.some((t) => /^(euroviisut|kaupungit)-/.test(t) && sen.some((s) => perhe(s) === perhe(t)))) p += 3;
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

const NOSTOJA = 3;
/** Toisen kokoelman nosto: päivittäin ja sivuittain vaihtuva Tiesitkö?-kysymys, kaudella puolet kerroista kauden kysymys.
 *  Kolme ehdokasta eri visoista, jotta jo pelattu visa korvautuu seuraavalla. */
export async function tiesitkoNostot(v: Pick<KoostajanVisa, "slug" | "collection">, iso: string, pois: string[]): Promise<Nosto[]> {
  const kelvot = (await haeKoukut(iso).catch(() => [])).filter((k) => k.kokoelma !== v.collection && k.slug !== v.slug && !pois.includes(k.slug));
  const paiva = paivaNumero(iso), kausivuoro = (paiva + Math.floor(luku(`${v.slug}|kausi`) * 2)) % 2 === 0;
  /* Kierros vaihtuu, kun lista on käyty läpi: sama kysymys ei toistu sivulla ennen sitä. */
  const jono = (lista: typeof kelvot) => {
    const j = [...lista].sort((a, b) => luku(`${v.slug}|${a.slug}|${a.nro}`) - luku(`${v.slug}|${b.slug}|${b.nro}`));
    const alku = j.length ? Math.floor(paiva / 2) % j.length : 0;
    return [...j.slice(alku), ...j.slice(0, alku)];
  };
  const kausi = jono(kelvot.filter((k) => k.kausi)), muut = jono(kelvot.filter((k) => !k.kausi));
  const nahty = new Set<string>();
  return (kausivuoro ? [...kausi, ...muut] : [...muut, ...kausi])
    .filter((k) => !nahty.has(k.slug) && nahty.add(k.slug)).slice(0, NOSTOJA)
    .map(({ slug, savy, nro, kuva, kuvaPos }) => ({ slug, savy, nro, kuva, kuvaPos }));
}

/** Visasivun alaosan asetus, tai null = visa käyttää tavallista visasivua. */
export async function koosta(v: KoostajanVisa): Promise<Visa2 | null> {
  const a = await valitse(v);
  if (!a) return null;
  const nostot = await tiesitkoNostot(v, helsinginPaiva().iso, a.lahi);
  /* Uudenvuoden visan nosto pysyy ensimmäisenä. */
  const karki = a.yllatys.filter((y) => y.slug === UUSIVUOSI);
  return { ...a, yllatys: nostot.length ? [...karki, ...nostot] : a.yllatys, kuvaY: KUVAN_Y[v.slug ?? ""] };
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

  const oma: Oma | null = Object.hasOwn(YKSITTAISET, v.slug) ? YKSITTAISET[v.slug] : null;
  const aihe = oma ?? (v.collection === "musiikki" && (v.section_tags ?? []).some((t) => t.startsWith("euroviisut-") && t !== "euroviisut-artistit")
    ? AIHEET.euroviisut : Object.hasOwn(AIHEET, v.collection ?? "") ? AIHEET[v.collection!] : null);
  if (!aihe) return null;
  return {
    lahi: oma?.lahi ?? [...await lahivisat(v, viikko), ...(aihe.lisa ?? [])].slice(0, MAARA), kumpi: aihe.kumpi, kumpiAiheet: aihe.kumpiAiheet, linkki: aihe.linkki, toinen: vuoro(aihe.toiset, "toinen"), kuvapeli, yllatys,
    kuva: v.collection === "musiikki" ? artistikuva(v.slug) : undefined,
  };
}
