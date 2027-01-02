// KUMPI? · KOLME ELÄMÄÄ — pelin 18 aihetta (Heikki 29.12.2026): Tietoniekan 17 kokoelmaa ja Yleisvisa.
// Aihe kootaan perusteemoista (teemat.ts): kysymys arvotaan aina yhden perusteeman säännöillä. Aiheen slug on sama kuin
// kokoelman slug (lib/kokoelmat/rekisteri.ts), joten kokoelmasivu, Yhdistä ja Kumpi? puhuvat samasta aiheesta.
// Puhdas moduuli: käytetään palvelimella, selaimessa ja laatuportissa.

import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { PERUSTEEMAT, SEURAT, YLEISTIETO_OSAT, seuraTeema, type Teema } from "@/lib/kumpi/teemat";
import type { KEnt } from "./tyypit";

export type Aihe = {
  slug: string;
  nimi: string;
  /** Aihekuvio ja -kuvake (lib/aihekuviot.ts). */
  kuvio: AihekuvioAvain;
  /** Perusteemat, joista parit arvotaan. */
  osat: Teema[];
  /** Visakysymysten ja käsin tehtyjen kysymysten teematunnisteet (kumpi_visakysymykset.teemat, kumpi_faktakysymykset.teemat): aina aiheen oma slug. */
  visat: string[];
  /** Kokoelmasivun slug (/kokoelma/<slug>), jos aiheella on kokoelma. */
  kokoelma: string | null;
  /** Hakukoneen otsikko ja kuvaus: mitä aiheessa verrataan. */
  kuvaus: string;
};

/** Teemat, jotka ovat vain tässä pelissä (Heikki 2.1.2027): kaupunkien ihmiset ja kohteet sekä Tieteen teknologiatapahtumat. */
const OMAT_TEEMAT: Teema[] = [
  { slug: "kaupunkilaiset", nimi: "Kaupunkien ihmiset", ryhma: "suomi", pooli: { tapa: "suomalaiset" }, attrs: ["born_in_city"] },
  { slug: "kaupunkikohteet", nimi: "Nähtävyydet ja tapahtumat", ryhma: "suomi", pooli: { tapa: "kind", kinds: ["attraction", "recurring_event"], rajaus: (e) => !!e.sijainti }, attrs: ["located_in"] },
  { slug: "teknologia", nimi: "Teknologia", ryhma: "tiede", pooli: { tapa: "kind", kinds: ["event"], rajaus: (e) => e.ryhma === "historia" && e.tags.includes("teknologia") }, attrs: ["year"] },
];

/** Perusteemojen muutokset tässä pelissä (Heikki 2.1.2027). Vanha Päivän Kumpi? käyttää samoja perusteemoja ja pysyy
 *  ennallaan, joten poistot ja uudet faktakysymykset ovat täällä eivätkä teemat.ts:ssä. */
const MUUTOKSET: Record<string, { pois?: string[]; lisaa?: string[]; rajaus?: (e: KEnt) => boolean }> = {
  "suomikiekon-legendat": { pois: ["height_cm"], lisaa: ["born_in_city"] },
  "liiga-pelaajat": { pois: ["height_cm", "liiga_clubs"] },
  luonto: { pois: ["lh_height_m", "lh_built"] },
  historia: { rajaus: (e) => !e.tags.includes("nostalgia") && !e.tags.includes("teknologia") },
  "suomen-historia": { rajaus: (e) => !e.tags.includes("nostalgia") && !e.tags.includes("teknologia") },
  sodat: { lisaa: ["war_start_year"] },
  maailma: { lisaa: ["country_capital", "driving_side"] },
  kirjat: { lisaa: ["book_author"] },
  euroviisut: { lisaa: ["esc_win_country"] },
  tiede: { lisaa: ["inventor"] },
};

const teema = (slug: string): Teema => {
  const t = PERUSTEEMAT.find((x) => x.slug === slug) ?? OMAT_TEEMAT.find((x) => x.slug === slug);
  if (!t) throw new Error(`Kumpi?: perusteema puuttuu: ${slug}`);
  const m = MUUTOKSET[slug];
  if (!m) return t;
  const r = m.rajaus;
  const pooli = r && t.pooli.tapa === "kind" ? { ...t.pooli, rajaus: (e: KEnt) => r(e) && (!(t.pooli as { rajaus?: (e: KEnt) => boolean }).rajaus || (t.pooli as { rajaus: (e: KEnt) => boolean }).rajaus(e)) } : t.pooli;
  return { ...t, pooli, attrs: [...t.attrs.filter((a) => !m.pois?.includes(a)), ...(m.lisaa ?? [])] };
};

const aihe = (slug: string, nimi: string, kuvio: AihekuvioAvain, osat: string[], kuvaus: string, visat: string[] = []): Aihe => ({
  slug, nimi, kuvio, osat: osat.map(teema), visat: [...new Set([slug, ...visat])], kokoelma: slug === "yleisvisa" ? null : slug, kuvaus,
});

/** Järjestys on /kumpi-sivun laattojen ja designin järjestys. */
export const AIHEET: Aihe[] = [
  aihe("yleisvisa", "Yleisvisa", "yleis", YLEISTIETO_OSAT, "Kaikki aiheet sekaisin luonnosta urheiluun ja politiikkaan", ["yleisvisa"]),
  aihe("jaakiekko", "Jääkiekko", "kiekko", ["suomikiekon-legendat", "liiga-pelaajat", "liiga-seurat"], "Leijonat, NHL-suomalaiset, Liigan pelaajat ja seurat", ["suomikiekon-legendat", "liiga"]),
  aihe("jalkapallo", "Jalkapallo", "jalkapallo", ["jalkapallo", "futismaat"], "Maaottelut, maaottelumaalit, Suomen mestaruudet ja MM-kisojen maat"),
  aihe("urheilu", "Urheilu", "urheilu", ["olympiavoittajat", "f1", "sm-seurat"], "Olympia- ja MM-mitalit, F1-mestarit ja SM-sarjojen seurat", ["urheilu"]),
  aihe("elokuvat", "Elokuvat", "elokuvat", ["elokuvat"], "Elokuvien ilmestymisvuodet, Oscarit, lipputulot ja katsojat Suomessa"),
  aihe("tv", "TV", "tv", ["tv-sarjat"], "Kotimaisten ja ulkomaisten sarjojen alkamisvuodet, kestot, kaudet ja jaksot"),
  aihe("musiikki", "Musiikki", "musiikki", ["musiikki"], "Spotify-kuuntelut, euroviisut ja yhtyeiden perustamisvuodet", ["musiikki"]),
  aihe("euroviisut", "Euroviisut", "euroviisut", ["euroviisut", "euroviisumaat"], "Suomen sijoitukset ja edustusvuodet, voittajat ja osallistujamaat"),
  aihe("tunnetut-henkilot", "Tähdet ja legendat", "tahdet", ["tunnetut-suomalaiset"], "Tunnettujen suomalaisten iät ja syntymäpaikat", ["ihmiset"]),
  aihe("nostalgia", "Nostalgia", "nostalgia", ["nostalgia"], "Kotimaiset tv-sarjat, elokuvat ja niiden katsojat, euroviisut ja tapahtumat 1960–2005"),
  aihe("historia", "Historia", "historia", ["historia", "suomen-historia", "hallitsijat", "sodat"], "Suomen ja maailman historian tapahtumat, hallitsijat ja sodat"),
  aihe("vaalit", "Vaalit", "vaalit", ["politiikka"], "Kansanedustajat, pääministerit ja presidentit"),
  aihe("tiede", "Tiede", "tiede", ["tiede", "yritykset", "teknologia", "alkuaineet", "taivaankappaleet"], "Keksinnöt, teknologia, yritykset, alkuaineet ja taivaankappaleet"),
  aihe("kulttuuri", "Kulttuuri", "kulttuuri", ["kirjat", "maalaukset", "kulttuurihenkilot"], "Kirjat, maalaukset sekä kirjailijat, taiteilijat ja säveltäjät"),
  aihe("kaupungit", "Kaupungit", "kaupungit", ["suomi", "kaupunkilaiset", "kaupunkikohteet"], "Suomen kaupungit ja maakunnat, niissä syntyneet ihmiset, nähtävyydet ja tapahtumat"),
  aihe("matkakohteet", "Matkakohteet", "matkakohteet", ["maailma", "nahtavyydet"], "Maat ja pääkaupungit, nähtävyydet, vuoret, järvet ja joet"),
  aihe("luonto", "Luonto", "luonto", ["luonto"], "Eläimet, muuttolinnut, järvet, joet, tunturit ja kansallispuistot"),
  aihe("juhlat", "Juhlat", "juhlat", ["joulu", "pyhat"], "Juhlapäivät, joululaulut, jouluelokuvat, perinteet ja vuodenvaihde maailmalla", ["joulu"]),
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
