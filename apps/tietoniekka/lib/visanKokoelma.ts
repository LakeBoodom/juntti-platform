// VISAN KOKOELMA — yksi resolveri visan kategorialle ja kokoelmasivulle.
//
// Siirretty app/(tn20)/peli/page.tsx:stä 19.9.2026 (Päivän visa -bugi B):
// etusivun Päivän visa -kortti näytti visan `collection`-kentän ("Yleistieto",
// jolle ei ole kokoelmasivua → 404), kun pelisivu näytti saman visan
// kategoriasta ratkaistun nimen ja linkin ("Suomen kaupungit" →
// /kokoelma/kaupungit). Nyt molemmat käyttävät tätä, joten ne sanovat saman.
//
// Kokoelman tunnistus (QA-003/013 + Heikki 1, 2, 5 — 29.8.2026):
// kaupunkivisat ovat kannassa collection=yleistieto/category=kaupungit,
// jääkiekko ja jalkapallo collection=urheilu → tunnistetaan category/genre-
// kentästä ja ohjataan omille teemasivuilleen. Yleistieto ei ole 2.0:ssa
// omana kokoelmana (Heikki 3) → hub /kokoelmat.

import { TIEDE_ACCENT, TIEDE_HERO } from "@/lib/tiede";
import { KAUPUNGIT_HERO_IMG } from "@/lib/kaupungit";
import { JK_HERO, JK_ACCENT } from "@/lib/jaakiekko";
import { JP_HERO } from "@/lib/jalkapallo";
import { NOSTALGIA_TAGI, nostalgiaNakyvissa } from "@/lib/nostalgiaJulkaisu";

export const COLLECTION_ACCENT: Record<string, string> = {
  tv: "#FF3D9E",
  urheilu: "#B6FF3C",
  elokuvat: "#FF5C3D",
  musiikki: "#A855F7",
  matkakohteet: "#46D6C8",
  yleistieto: "#E8A320",
  kulttuuri: "#E8A320",
  historia: "#E8A320",
  luonto: "#3FBF7F",
  "tunnetut-henkilot": "#C9A96A",
  juhlat: "#E8A320",
  vaalit: "#B4A5FF",
};
export const COLLECTION_HUB: Record<string, string> = {
  tv: "/kokoelma/tv",
  urheilu: "/kokoelma/urheilu",
  elokuvat: "/kokoelma/elokuvat",
  musiikki: "/kokoelma/musiikki",
  matkakohteet: "/kokoelma/matkakohteet",
  kulttuuri: "/kokoelma/kulttuuri",
  historia: "/kokoelma/historia",
  luonto: "/kokoelma/luonto",
  "tunnetut-henkilot": "/kokoelma/tunnetut-henkilot",
  juhlat: "/kokoelma/juhlat",
  vaalit: "/kokoelma/vaalit",
};
/* ── Kokoelman tunnistus (QA-003/013 + Heikki 1, 2, 5 — 29.8.2026):
   kaupunkivisat ovat kannassa collection=yleistieto/category=kaupungit,
   jääkiekko ja jalkapallo collection=urheilu → tunnistetaan category/genre-
   kentästä ja ohjataan omille teemasivuilleen. Yleistieto ei ole 2.0:ssa
   omana kokoelmana (Heikki 3) → hub /kokoelmat. ── */
export type Resolved = { key: string; label: string; hub: string; bg: string; accent: string };
/** Nostalgian visat, jotka ovat kannassa yleistietoa ilman nostalgia-tagia (tagi toisi visan kokoelmasivun osioihin toiseen
 *  kertaan, koska se on jo sivun sisäänheitto). Koti on silti Nostalgia (Heikki 24.12.2026). */
const NOSTALGIAN_OMAT = new Set(["nostalgiavisa-80-ja-90-luku"]);
const NOSTALGIA_KOTI: Resolved = { key: "nostalgia", label: "Nostalgia", hub: "/kokoelma/nostalgia", bg: "/20/nostalgia/hero.webp", accent: "#F0A24B" };

export function resolveCollection(q: { slug?: string | null; collection: string | null; category: string | null; genre: string | null }): Resolved {
  if (q.slug && NOSTALGIAN_OMAT.has(q.slug) && nostalgiaNakyvissa()) return NOSTALGIA_KOTI;
  const collection = q.collection ?? "yleistieto";
  const cat = q.category ?? "", genre = q.genre ?? "";
  /* Megat (category=mega, collection yleistieto tai tv): oma hub /megavisat.
     Lisätty 19.9.2026 — etusivun Päivän visa -kortti näytti niille
     "Yleistieto" / "Tv". Pelisivu ohjaa megat ?mega=-haaraan, joten tämä
     ei muuta pelinäkymää. */
  /* Aikamatka (7.12.2026): vuosivisat (collection = category = 'aikamatka') → hubi /aikamatka. */
  if (collection === "aikamatka") return { key: "aikamatka", label: "Aikamatka", hub: "/aikamatka", bg: "/20/aikamatka/hero-900.webp", accent: "#E8A320" };
  if (cat === "mega") return { key: "megavisat", label: "Megavisat", hub: "/megavisat", bg: "/20/megavisa.webp", accent: "#E8A320" };
  if (cat === "kaupungit") return { key: "kaupungit", label: "Suomen kaupungit", hub: "/kokoelma/kaupungit", bg: KAUPUNGIT_HERO_IMG, accent: "#E8A320" };
  /* Tiede ja teknologia (20.9.2026): visat ovat kannassa yleistietoa, kokoelma
     tunnistetaan kategoriasta — sama periaate kuin kaupunkivisoilla. */
  /* Vaalit ja politiikka (5.10.2026): eduskuntavaalivisat ovat category='politiikka'. */
  if (cat === "politiikka") return { key: "vaalit", label: "Vaalit ja politiikka", hub: "/kokoelma/vaalit", bg: "/20/vaalit/hero.webp", accent: "#B4A5FF" };
  if (cat === "tiede-teknologia") return { key: "tiede", label: "Tiede ja teknologia", hub: "/kokoelma/tiede", bg: TIEDE_HERO.img, accent: TIEDE_ACCENT };
  if (cat === "jaakiekko" || genre === "jaakiekko") return { key: "jaakiekko", label: "Jääkiekko", hub: "/kokoelma/jaakiekko", bg: JK_HERO.img, accent: JK_ACCENT };
  if (genre === "jalkapallo") return { key: "jalkapallo", label: "Jalkapallo", hub: "/kokoelma/jalkapallo", bg: JP_HERO.img, accent: "#B6FF3C" };
  if (collection === "yleistieto") return { key: "yleistieto", label: "Yleistieto", hub: "/kokoelmat", bg: "/20/hero-mikko-laura.webp", accent: "#E8A320" };
  return {
    key: collection,
    label: COLLECTION_LABEL[collection] ?? "Visa",
    hub: COLLECTION_HUB[collection] ?? "/kokoelmat",
    bg: COLLECTION_BG[collection] ?? "/20/hero-mikko-laura.webp",
    accent: COLLECTION_ACCENT[collection] ?? "#E8A320",
  };
}

/** Pelisivun kotikokoelma (Heikki 10.12.2026): Nostalgia-tagin visan paluulinkki, "Pelaa seuraavaksi" ja ristiinnostot
 *  tulevat Nostalgiasta, kun kokoelma on näkyvissä (tuotannossa vasta julkaisun jälkeen). Muuten resolveCollection. */
export function visanKoti(q: { slug?: string | null; collection: string | null; category: string | null; genre: string | null; section_tags?: string[] | null }): Resolved {
  if (q.section_tags?.includes(NOSTALGIA_TAGI) && nostalgiaNakyvissa())
    return NOSTALGIA_KOTI;
  return resolveCollection(q);
}

export const COLLECTION_BG: Record<string, string> = {
  tv: "/20/hero-tv-laura.webp",
  urheilu: "/20/hero-urheilu-mikko.webp",
  elokuvat: "/20/teema-elokuvat.webp",
  musiikki: "/20/teema-musiikki.webp",
  matkakohteet: "/20/maantieto/hero-landing.webp",
  kulttuuri: "/20/kulttuuri/hero-kollaasi.webp",
  historia: "/20/historia/hero-aikajana.webp",
  luonto: "/20/luonto/hero-landing.webp",
  "tunnetut-henkilot": "/20/teema-tunnetut-henkilot-kollaasi.webp", // 16.11.2026: oli AI-kuva
  juhlat: "/20/juhlat/halloween.webp",
  vaalit: "/20/vaalit/hero.webp",
};
export const COLLECTION_LABEL: Record<string, string> = {
  tv: "TV ja suoratoisto",
  urheilu: "Urheilu",
  elokuvat: "Elokuvat",
  musiikki: "Musiikki",
  matkakohteet: "Maantieto",
  yleistieto: "Yleistieto",
  kulttuuri: "Kulttuuri",
  historia: "Historia",
  luonto: "Luonto",
  "tunnetut-henkilot": "Tähdet ja legendat",
  juhlat: "Juhlat",
  vaalit: "Vaalit ja politiikka",
};


/* SEO-erä A3 (2.10.2026): kokoelman naapurit ristiinnostojen viimeiselle portaalle
   (lib/related.ts). Avaimena resolveCollection().key. Juhlat eivät ole kenenkään naapuri
   (sesonkisidonnaisia), mutta juhlavisalle tarjotaan kulttuuria ja historiaa. */
export const COLLECTION_NEIGHBORS: Record<string, string[]> = {
  tv: ["elokuvat", "musiikki", "tunnetut-henkilot"],
  elokuvat: ["tv", "musiikki", "kulttuuri"],
  musiikki: ["tv", "elokuvat", "tunnetut-henkilot"],
  urheilu: ["tunnetut-henkilot", "historia"],
  jaakiekko: ["urheilu"],
  jalkapallo: ["urheilu"],
  historia: ["kulttuuri", "matkakohteet", "tunnetut-henkilot"],
  kulttuuri: ["historia", "musiikki", "elokuvat"],
  luonto: ["matkakohteet", "yleistieto"],
  matkakohteet: ["luonto", "historia"],
  kaupungit: ["matkakohteet", "historia"],
  tiede: ["luonto", "historia"],
  "tunnetut-henkilot": ["tv", "musiikki", "urheilu"],
  juhlat: ["kulttuuri", "historia"],
  vaalit: ["historia", "tunnetut-henkilot"],
  yleistieto: ["historia", "matkakohteet", "luonto"],
};
