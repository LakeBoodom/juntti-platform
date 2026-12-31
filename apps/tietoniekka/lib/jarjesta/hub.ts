// JÄRJESTÄ: pelimuodon sivu ja henkilöpakat (vain suomalaiset, syntymäajan mukaan). Muut aiheet: pakat.ts.
// Tavallinen moduuli: käytetään sekä palvelimella että clientillä.
import type { KasinKoukku } from "@/lib/koukku";

export const HUB_HREF = "/peli/jarjesta";
export const HUB = { href: HUB_HREF, nimi: "Järjestä" };

export type HubPakka = {
  slug: string;
  /** Kortin nimi; U+00AD-tavuviivat sallittu (KORTTISÄÄNTÖ: pitkät yhdyssanat kapeassa kortissa). */
  nimi: string;
  /** Hubin pyörylän nimi, jos eri kuin pakan nimi. */
  hubNimi?: string;
  meta: string;
  kuva: string;
  /** Hubin pyörylässä kolme pientä kasvoa yhden kuvan sijaan. */
  kolmikko?: string[];
  href: string;
};

export type IkaPakka = HubPakka & { kategoria: string; kuvaus: string; pelilause: string; koukku?: KasinKoukku };

/* Hubin pyörylät: omat kopiot (henkilokuvat.ts), krediitit henkilokuvalahteet.ts → /kuvien-lahteet. */
const SELANNE = "/20/henkilot/k/teemu-selanne-on-the-ice-november-2010-8f51e8.webp";
const TAHKA = "/20/henkilot/k/lauri-tahka-407-e310c0.webp";
const SALMINEN = "/20/henkilot/k/esko-salminen-2-d1cf20.webp";
const OKSANEN = "/20/henkilot/k/sofia-oksanen-vinnare-av-nordiska-radets-littera-d7443a.webp";
const SAARILUOMA = "/20/henkilot/k/jaakko-saariluoma-779a95.webp";

/** Henkilöpakka: suomalaiset (celebrities.suomalainen), ikäjärjestys syntymäpäivän mukaan. */
export const HENKILOPAKKA: IkaPakka = {
  slug: "tunnetut-suomalaiset",
  kategoria: "suomalaiset",
  nimi: "Tunnetut suomalaiset",
  hubNimi: "Kaikki alat",
  meta: "Syntymävuosi",
  kuva: "/20/jarjesta/tunnetut-suomalaiset.webp",
  kolmikko: [SELANNE, TAHKA, SAARILUOMA],
  href: `${HUB_HREF}/tunnetut-suomalaiset`,
  kuvaus: "Aseta kuusi tunnettua henkilöä syntymävuoden mukaan vanhimmasta nuorimpaan.",
  pelilause: "Suomalaiset syntymävuoden mukaan, vanhin ensin.",
  koukku: { kysymys: "Kumpi syntyi ensin?", vaihtoehdot: ["Sauli Niinistö", "Tarja Halonen"] },
};

/** Alan pakka: sivuston henkilöryhmä, vain suomalaiset. Media, vaikuttajat ja poliitikot vain Kaikki alat -pakassa (CD 4a). */
const alanPakka = (slug: string, nimi: string, kohde: string, kuva: string, koukku: KasinKoukku): IkaPakka => ({
  slug,
  kategoria: `suomalaiset:${slug}`,
  nimi,
  meta: "Syntymävuosi",
  kuva,
  href: `${HUB_HREF}/${slug}`,
  kuvaus: `Aseta kuusi tunnettua suomalaista ${kohde} syntymävuoden mukaan vanhimmasta nuorimpaan.`,
  pelilause: `${nimi} syntymävuoden mukaan, vanhin ensin.`,
  koukku,
});

export const IKA_PAKAT: IkaPakka[] = [
  /* Koukut (v4 §4, vaihe 4): syntymävuodet tarkistettu celebrities-taulusta 31.12.2026. */
  alanPakka("urheilijat", "Urheilijat", "urheilijaa", SELANNE, { kysymys: "Kumpi syntyi ensin?", vaihtoehdot: ["Jari Litmanen", "Teemu Selänne"] }),
  alanPakka("muusikot", "Muusikot", "muusikkoa", TAHKA, { kysymys: "Kumpi syntyi ensin?", vaihtoehdot: ["Laura Voutilainen", "Samuli Putro"] }),
  alanPakka("nayttelijat", "Näyttelijät", "näyttelijää", SALMINEN, { kysymys: "Kumpi syntyi ensin?", vaihtoehdot: ["Laura Malmivaara", "Peter Franzén"] }),
  alanPakka("kirjailijat", "Kirjailijat", "kirjailijaa", OKSANEN, { kysymys: "Kumpi syntyi ensin?", vaihtoehdot: ["Jari Tervo", "Kari Hotakainen"] }),
  HENKILOPAKKA,
];

export const haeIkaPakka = (slug: string) => IKA_PAKAT.find((p) => p.slug === slug) ?? null;
