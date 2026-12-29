// KUMPI? · KOLME ELÄMÄÄ — pelin 18 aihetta (Heikki 29.12.2026): Tietoniekan 17 kokoelmaa ja Yleisvisa.
// Aihe kootaan perusteemoista (teemat.ts): kysymys arvotaan aina yhden perusteeman säännöillä. Aiheen slug on sama kuin
// kokoelman slug (lib/kokoelmat/rekisteri.ts), joten kokoelmasivu, Yhdistä ja Kumpi? puhuvat samasta aiheesta.
// Puhdas moduuli: käytetään palvelimella, selaimessa ja laatuportissa.

import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { PERUSTEEMAT, SEURAT, YLEISTIETO_OSAT, seuraTeema, type Teema } from "@/lib/kumpi/teemat";

export type Aihe = {
  slug: string;
  nimi: string;
  /** Aihekuvio ja -kuvake (lib/aihekuviot.ts). */
  kuvio: AihekuvioAvain;
  /** Perusteemat, joista parit arvotaan. */
  osat: Teema[];
  /** Tietovisakysymysten teematunnisteet (kumpi_visakysymykset.teemat). Tyhjä = ei visakysymyksiä. */
  visat: string[];
  /** Kokoelmasivun slug (/kokoelma/<slug>), jos aiheella on kokoelma. */
  kokoelma: string | null;
  /** Hakukoneen otsikko ja kuvaus: mitä aiheessa verrataan. */
  kuvaus: string;
};

const teema = (slug: string): Teema => {
  const t = PERUSTEEMAT.find((x) => x.slug === slug);
  if (!t) throw new Error(`Kumpi?: perusteema puuttuu: ${slug}`);
  return t;
};

const aihe = (slug: string, nimi: string, kuvio: AihekuvioAvain, osat: string[], kuvaus: string, visat: string[] = []): Aihe => ({
  slug, nimi, kuvio, osat: osat.map(teema), visat, kokoelma: slug === "yleisvisa" ? null : slug, kuvaus,
});

/** Järjestys on /kumpi-sivun laattojen ja designin järjestys. */
export const AIHEET: Aihe[] = [
  aihe("yleisvisa", "Yleisvisa", "yleis", YLEISTIETO_OSAT, "Kaikki aiheet sekaisin luonnosta urheiluun ja politiikkaan", ["yleisvisa"]),
  aihe("jaakiekko", "Jääkiekko", "kiekko", ["suomikiekon-legendat", "liiga-pelaajat", "liiga-seurat"], "Leijonat, NHL-suomalaiset, Liigan pelaajat ja seurat", ["suomikiekon-legendat", "liiga"]),
  aihe("jalkapallo", "Jalkapallo", "jalkapallo", ["jalkapallo"], "Maaottelut, maaottelumaalit ja Suomen mestaruudet"),
  aihe("urheilu", "Urheilu", "urheilu", ["olympiavoittajat", "f1", "sm-seurat"], "Olympia- ja MM-mitalit, F1-mestarit ja SM-sarjojen seurat", ["urheilu"]),
  aihe("elokuvat", "Elokuvat", "elokuvat", ["elokuvat"], "Elokuvien ilmestymisvuodet, Oscarit ja lipputulot"),
  aihe("tv", "TV", "tv", ["tv-sarjat"], "Kotimaisten ja ulkomaisten sarjojen alkamisvuodet, kaudet ja jaksot"),
  aihe("musiikki", "Musiikki", "musiikki", ["musiikki"], "Spotify-kuuntelut, euroviisut ja yhtyeiden perustamisvuodet", ["musiikki"]),
  aihe("euroviisut", "Euroviisut", "euroviisut", ["euroviisut"], "Suomen sijoitukset ja edustusvuodet sekä voittajat"),
  aihe("tunnetut-henkilot", "Tähdet ja legendat", "tahdet", ["tunnetut-suomalaiset"], "Tunnettujen suomalaisten iät ja syntymäpaikat", ["ihmiset"]),
  aihe("nostalgia", "Nostalgia", "nostalgia", ["nostalgia"], "Kotimaiset tv-sarjat, elokuvat, euroviisut ja tapahtumat 1960–2005"),
  aihe("historia", "Historia", "historia", ["historia", "suomen-historia"], "Suomen ja maailman historian tapahtumat"),
  aihe("vaalit", "Vaalit", "vaalit", ["politiikka"], "Kansanedustajat, pääministerit ja presidentit"),
  aihe("tiede", "Tiede", "tiede", ["tiede", "yritykset"], "Keksintöjen, läpimurtojen ja yritysten vuodet"),
  aihe("kulttuuri", "Kulttuuri", "kulttuuri", ["kirjat"], "Klassikkokirjojen ilmestymisvuodet Suomesta ja maailmalta"),
  aihe("kaupungit", "Kaupungit", "kaupungit", ["suomi"], "Suomen kaupunkien ja maakuntien asukasluvut, iät ja pinta-alat"),
  aihe("matkakohteet", "Matkakohteet", "matkakohteet", ["maailma"], "Maat, vuoret, järvet ja joet"),
  aihe("luonto", "Luonto", "luonto", ["luonto"], "Eläimet, järvet, joet, tunturit, kansallispuistot ja majakat"),
  aihe("juhlat", "Juhlat", "juhlat", ["joulu"], "Joululaulut, jouluelokuvat, perinteet ja vuodenvaihde maailmalla", ["joulu"]),
];

export const aiheSlugilla = (slug: string): Aihe | null => AIHEET.find((a) => a.slug === slug) ?? null;

/* ─── Erikoispakat aiheen sisällä ──────────────────────────────────── */

/** Harry Potter on Kulttuurin erikoispakka: /kumpi/kulttuuri?pakka=harry-potter. */
export const HARRY_POTTER: Aihe = {
  slug: "harry-potter", nimi: "Harry Potter", kuvio: "kulttuuri", osat: [teema("harry-potter")], visat: ["harry-potter"],
  kokoelma: "kulttuuri", kuvaus: "Kirjojen ja elokuvien vuodet, elokuvien pituudet ja näyttelijät",
};
export const PAKAT: Record<string, { aihe: string; pakka: Aihe }> = {
  "harry-potter": { aihe: "kulttuuri", pakka: HARRY_POTTER },
};
export const pakkaHref = (slug: string) => `/kumpi/${PAKAT[slug].aihe}?pakka=${slug}`;

/** Oma seura on Jääkiekon sisällä oleva seuravalinta: /kumpi/seura/<seura>. */
export function seuraAihe(slug: string): Aihe | null {
  const t = seuraTeema(slug);
  const s = SEURAT.find((x) => x.slug === slug);
  if (!t || !s) return null;
  return { slug: t.slug, nimi: s.nimi, kuvio: "kiekko", osat: [t], visat: [t.slug], kokoelma: "jaakiekko", kuvaus: `${s.nimi}: ottelut, maalit, pisteet ja kaudet Liigassa` };
}

/* ─── Vanhat teemaosoitteet ────────────────────────────────────────── */

/** Vanha /kumpi/<teema> → aiheen osoite (pysyvä ohjaus, next.config). Teemat, joiden slug on sama kuin aiheen, pysyvät. */
export const VANHAT_OSOITTEET: Record<string, string> = {
  yleistieto: "/kumpi/yleisvisa",
  "suomikiekon-legendat": "/kumpi/jaakiekko",
  liiga: "/kumpi/jaakiekko",
  "liiga-seurat": "/kumpi/jaakiekko",
  ihmiset: "/kumpi/tunnetut-henkilot",
  "tunnetut-suomalaiset": "/kumpi/tunnetut-henkilot",
  "tv-sarjat": "/kumpi/tv",
  "suomen-historia": "/kumpi/historia",
  politiikka: "/kumpi/vaalit",
  yritykset: "/kumpi/tiede",
  "suomalaiset-yritykset": "/kumpi/tiede",
  kirjat: "/kumpi/kulttuuri",
  "harry-potter": pakkaHref("harry-potter"),
  suomi: "/kumpi/kaupungit",
  maailma: "/kumpi/matkakohteet",
  joulu: "/kumpi/juhlat",
};

/** Teeman slug (vanha tai uusi) → aihe. Käyttäjät: promot, visasivun ehdotukset, kokoelmien asetukset. */
export function aiheTeemalle(slug: string): Aihe | null {
  if (slug.startsWith("seura-")) return seuraAihe(slug.slice(6));
  if (PAKAT[slug]) return PAKAT[slug].pakka;
  return aiheSlugilla(slug) ?? aiheSlugilla((VANHAT_OSOITTEET[slug] ?? "").replace("/kumpi/", "")) ?? AIHEET.find((a) => a.kokoelma && a.osat.some((o) => o.slug === slug)) ?? null;
}

/** Aihe pelin osoitteesta: "/kumpi/tv?sarja=…", "/kumpi/seura/tappara", "/kumpi/kulttuuri?pakka=harry-potter". */
export function aiheOsoitteesta(href: string): Aihe | null {
  const [polku, haku = ""] = href.split("?");
  const seura = polku.match(/^\/kumpi\/seura\/([a-z0-9-]+)$/)?.[1];
  if (seura) return seuraAihe(seura);
  const pakka = new URLSearchParams(haku).get("pakka");
  return pakka && PAKAT[pakka] ? PAKAT[pakka].pakka : aiheTeemalle(polku.split("/").pop() ?? "");
}

/** Pelin osoite ja hakuparametrit (?sarja=, ?valinta=). */
export const pelinOsoite = (a: Aihe, p: Record<string, string>) => { const h = aiheHref(a); return `${h}${h.includes("?") ? "&" : "?"}${new URLSearchParams(p)}`; };

export function aiheHref(a: Aihe): string {
  if (a.slug.startsWith("seura-")) return `/kumpi/seura/${a.slug.slice(6)}`;
  return PAKAT[a.slug] ? pakkaHref(a.slug) : `/kumpi/${a.slug}`;
}

/* ─── Vaihto kokoelma kerrallaan (Heikki 29.12.2026) ───────────────── */

/** Kokoelmat, joiden Kumpi? on uusi peli. Lisäys tähän vaihtaa kokoelman kortin, visasivujen kortin, pelisivun ja jakokuvan
 *  sekä ohjaa kokoelman vanhat teemaosoitteet. Muut aiheet, Päivän Kumpi?, Putki ja /kumpi käyttävät vanhaa peliä (lib/kumpi). */
export const UUDET_KOKOELMAT: string[] = ["musiikki"];

export const onUusi = (a: Aihe) => a.kokoelma !== null && UUDET_KOKOELMAT.includes(a.kokoelma);

/** Teeman (vanha tai uusi slug) aihe, jos se pelataan jo uudella pelillä. */
export const uusiAihe = (teema: string): Aihe | null => { const a = aiheTeemalle(teema); return a && onUusi(a) ? a : null; };
