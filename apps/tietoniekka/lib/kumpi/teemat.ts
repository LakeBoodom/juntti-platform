// KUMPI? 2.0 — teemat (brief 20.11.2026, A3). Teema on suodatin: pool (kindit + rajaus) ja sallitut attribuutit.
// Hubin kuusi ryhmää (Heikki 20.11.): jääkiekolla kolme korttia, 17 seuraa vain Oma seura -valinnasta.
// Puhdas moduuli: käytetään palvelimella, selaimessa ja laatuportissa (scripts/kumpi-laatu.ts).

import type { KEnt } from "./tyypit";
import { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";
import { NOSTALGIA_JULKAISTU } from "@/lib/nostalgiaJulkaisu";
import { HARRY_POTTER_JULKAISTU } from "@/lib/harryPotterJulkaisu";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU } from "@/lib/jouluJulkaisu";
import { kaudella } from "@/lib/kausi";
import { helsinginPaiva } from "@/lib/aika";

/** Joululaulut (song_year) Musiikki-teemassa (Heikki 15.12.2026: pois 1.1.2027 alkaen). Palautus esim. seuraavaksi
 *  joulukaudeksi: päivitä päivämäärät. Vaikuttaa myös Yleistietoon (Päivän Kumpi?), jonka osa Musiikki on. */
export const JOULULAULUT_MUSIIKISSA: Kausi = { alku: "2026-12-01", loppu: "2026-12-31" };
const MUSIIKKI_ATTRS = ["spotify_streams_fi", "spotify_streams_global", "band_founded", "song_year", "esc_year", "esc_win_year", "esc_final_place"];
export const musiikinAttrs = (iso: string = helsinginPaiva().iso): string[] =>
  kaudella(JOULULAULUT_MUSIIKISSA, iso) ? MUSIIKKI_ATTRS : MUSIIKKI_ATTRS.filter((a) => a !== "song_year");
export const musiikinPerheTavoite = (iso: string = helsinginPaiva().iso): Record<string, number> =>
  kaudella(JOULULAULUT_MUSIIKISSA, iso)
    ? { spotify: 2, euroviisut: 3, song_year: 2, band_founded: 2 }
    : { spotify: 2, euroviisut: 3, band_founded: 2 };
import type { Kausi } from "@/lib/kausi";
import { NOSTALGIA_ALKU, NOSTALGIA_LOPPU, NOSTALGIA_VUOTONIMET } from "@/lib/nostalgiaPelit";

/** SM-sarjat-teeman seurojen group_keyt (Heikki 23.11.2026). Myös lib/kumpi/data.ts lataa vain nämä + Liigan. */
export const SM_SARJAT = ["korisliiga", "lentopallo-mestaruusliiga", "superpesis", "veikkausliiga"];

/** Suomalainen järvi tai joki: tags sisältää "suomi" (Cowork 20.11.2026; rajavesillä myös "rajavesi"). Uusi järvi tai
 *  joki menee oikeaan teemaan tagin perusteella, ilman nimilistaa. */
export const suomenVesi = (e: KEnt) => e.tags.includes("suomi");
/* Historia-teemoihin eivät tule tuotteiden ja laitteiden lanseeraukset (Heikki 11.12.2026): nostalgiakohteet (karkit,
   limsat, pelikonsolit, puhelimet) ovat group_key historia, jotta ne pääsevät Nostalgiaan, mutta Historiassa ja Suomen
   historiassa ne syrjäyttäisivät varsinaiset tapahtumat. Musiikki-, urheilu- ja arkitapahtumat saavat jäädä. */
const historiaTapahtuma = (e: KEnt) => e.ryhma === "historia" && !e.tags.some((t) => t === "tuote" || t === "laite");

export type Ryhma = "yleistieto" | "jaakiekko" | "urheilu" | "suomi" | "luonto" | "maailma" | "ihmiset" | "historia" | "viihde"
  | "talous" | "tiede" | "kulttuuri";

/** Hubin ryhmäjärjestys (Heikki 20.11.2026): jääkiekko ei alussa, jotta hubi ei näytä jääkiekkopeliltä. */
export const RYHMAT: Array<{ avain: Ryhma; nimi: string }> = [
  { avain: "yleistieto", nimi: "Yleistieto" },
  { avain: "suomi", nimi: "Suomi" },
  { avain: "luonto", nimi: "Luonto" },
  { avain: "urheilu", nimi: "Urheilu" },
  { avain: "jaakiekko", nimi: "Jääkiekko" },
  { avain: "maailma", nimi: "Maailma" },
  { avain: "ihmiset", nimi: "Ihmiset" },
  /* Historia (Heikki 26.11.2026, HISTORIA_TAPAHTUMAT_2026_11_26): tapahtumien vuodet. */
  { avain: "historia", nimi: "Historia" },
  /* Viihde (Heikki 24.11.2026): ensimmäisenä teemana Musiikki. */
  { avain: "viihde", nimi: "Viihde" },
  /* Talous, Tiede ja Kulttuuri (Cowork 6.12.2026, Heikki 10.12.2026): yritysten perustamis-, keksintöjen ja kirjojen
     ilmestymisvuodet. */
  { avain: "talous", nimi: "Talous" },
  { avain: "tiede", nimi: "Tiede" },
  { avain: "kulttuuri", nimi: "Kulttuuri" },
];

/** Hubin rivikuvat (288 × 216, scripts/rivikuvat.py): sivuston omia kopioita, krediitit jo /kuvien-lahteet-sivulla. */
/** Hubin rivin tietorivi (Heikki 20.11.2026: kirjoitetaan, kun kokoelma on vahvistettu). Mitä teemassa verrataan;
 *  ei lukumääriä. */
export const KUVAUKSET: Record<string, string> = {
  yleistieto: "Kaikki aiheet sekaisin luonnosta urheiluun ja politiikkaan",
  suomi: "Kaupunkien ja maakuntien asukasluvut, iät ja pinta-alat",
  luonto: "Eläimet, muuttolinnut, järvet, joet, tunturit, kansallispuistot ja majakat",
  urheilu: "Olympia- ja MM-mitalit, F1-mestarit ja SM-sarjojen seurat",
  "suomikiekon-legendat": "Stanley Cupit, MM-kullat ja NHL-urat",
  liiga: "Ottelut, maalit, pisteet ja seurat",
  maailma: "Maat, vuoret, järvet ja joet",
  ihmiset: "Tunnetut suomalaiset ja syntymäpaikat, kansanedustajat, pääministerit ja presidentit",
  musiikki: "Spotify-kuuntelut, euroviisut sekä kappaleiden ja yhtyeiden vuodet",
  euroviisut: "Suomen sijoitukset ja edustusvuodet sekä voittajat",
  nostalgia: "Kotimaiset tv-sarjat, elokuvat ja niiden katsojat, euroviisut ja tapahtumat 1960–2005",
  historia: "Suomen ja maailman historian tapahtumat aikajärjestyksessä",
  "suomen-historia": "Sodat, politiikka, kulttuuri ja urheilu Suomen historiasta",
  yritykset: "Suomalaisten ja maailman yritysten perustamisvuodet",
  "suomalaiset-yritykset": "Suomalaisten yritysten perustamisvuodet",
  tiede: "Keksintöjen ja läpimurtojen vuodet",
  kirjat: "Klassikkokirjojen ilmestymisvuodet ja käännöskielet",
  "harry-potter": "Kirjojen ja elokuvien vuodet, elokuvien pituudet ja näyttelijät",
  joulu: "Joululaulut, jouluelokuvat, perinteet ja vuodenvaihde maailmalla",
  "tv-sarjat": "Kotimaisten ja ulkomaisten sarjojen alkamisvuodet, kestot, kaudet ja jaksot",
  elokuvat: "Elokuvien ilmestymisvuodet, Oscarit, lipputulot ja katsojat Suomessa",
  jalkapallo: "Maaottelut, maaottelumaalit ja Suomen mestaruudet",
  politiikka: "Kansanedustajat, pääministerit ja presidentit",
};

/* Heikki 22.11.2026: Liiga ja Oma seura Liigan otteluvalokuviin (Manse- ja Satakunnan derby), Barkov Suomikiekon
   legendoille, Luonto ja Suomi samat kuin etusivun Luonto- ja Kaupungit-korteissa, Urheilu Iivo Niskanen. */
export const RIVIKUVAT: Record<string, string> = {
  suomi: "/20/rivi/kokoelma-kaupungit.webp",
  luonto: "/20/rivi/kokoelma-luonto.webp",
  "suomikiekon-legendat": "/20/rivi/kokoelma-jaakiekko.webp",
  liiga: "/20/rivi/kumpi-liiga.webp",
  "oma-seura": "/20/rivi/kumpi-oma-seura.webp",
  yleistieto: "/20/rivi/mega-suuri-mega-50.webp",
  urheilu: "/20/rivi/kumpi-urheilu.webp",
  ihmiset: "/20/rivi/kokoelma-tunnetut-henkilot.webp",
  maailma: "/20/rivi/kumpi-vuoret.webp",
  // Eppu Normaali, Rakuuna Rock 2014 (Heikki 24.11.2026); krediitti rivillä eppu-normaali-tietovisa.
  musiikki: "/20/rivi/kumpi-musiikki.webp",
  // Sama kuin Musiikin Euroviisut-kortissa (Liverpoolin 2023 lava); krediitti rivillä euroviisut-kautta-aikojen.
  euroviisut: "/20/rivi/kokoelma-euroviisut.webp",
  // Sama kuin kokoelmasivun Historia-kortissa (Mannerheim, SA-kuva); krediitti rivillä aihe-historia.
  historia: "/20/rivi/kokoelma-historia.webp",
  // C-kasetti (krediitti rivillä kadonnut-suomi-arjen-muistot, Nostalgia 9.12.2026).
  nostalgia: "/20/rivi/kumpi-nostalgia.webp",
  // Svinhufvudin senaatti 1917 (krediitti rivillä suomen-itsenaistyminen-visa).
  "suomen-historia": "/20/rivi/kumpi-suomen-historia.webp",
  // Nokia 9000 Communicator (krediitti rivillä suomi-maailmalle-modernin-suomen-nousu).
  yritykset: "/20/rivi/kumpi-yritykset.webp",
  // Iittalan lasitehdas 1950-luvulla (krediitti rivillä suomalainen-design-tunnetko-klassikot).
  "suomalaiset-yritykset": "/20/rivi/kumpi-suomalaiset-yritykset.webp",
  // Sama kuin Teknologian ensimmäiset hetket -visan kuva (puhelin, lennätin ja lentokone).
  tiede: "/20/rivi/kumpi-tiede.webp",
  // Sama kuin Tunnetko suomalaiset kirjailijat -visan kuva (kirjahyllyt; krediitti visan rivillä).
  kirjat: "/20/rivi/kumpi-kirjat.webp",
  // Jacobite-juna Glenfinnanin maasillalla (sama kuin Harry Potter -visan kuva; krediitti rivillä harry-potter-elokuvavisa).
  "harry-potter": "/20/rivi/kumpi-harry-potter.webp",
  // Sama kuin Joulu maailmalla -visan kuva.
  joulu: "/20/rivi/kumpi-joulu.webp",
  // Kokoelmasivujen rivikuvat (Heikki 24.12.2026): sama kuva kuin teeman kotikokoelmalla.
  "tv-sarjat": "/20/rivi/kokoelma-tv.webp",
  elokuvat: "/20/rivi/kokoelma-elokuvat.webp",
  jalkapallo: "/20/rivi/kokoelma-jalkapallo.webp",
  politiikka: "/20/rivi/kokoelma-vaalit.webp",
};

/** Jääkiekon jakauma kymmenen kysymyksen jaksossa (A2): 3 tilasto + 3 ura/seura + 2 saavutus + 2 tausta. */
export type KiekkoLuokka = "tilasto" | "ura" | "saavutus" | "tausta";
export const KIEKKO_JAKAUMA: Record<KiekkoLuokka, number> = { tilasto: 3, ura: 3, saavutus: 2, tausta: 2 };

export const KIEKKO_LUOKKA: Record<string, KiekkoLuokka> = {
  liiga_games: "tilasto", liiga_goals: "tilasto", liiga_assists: "tilasto", liiga_points: "tilasto",
  liiga_gk_wins: "tilasto", liiga_shutouts: "tilasto",
  nhl_games: "tilasto", nhl_goals: "tilasto", nhl_assists: "tilasto", nhl_points: "tilasto",
  nhl_gk_wins: "tilasto", nhl_shutouts: "tilasto",
  nt_games: "tilasto", nt_goals: "tilasto", nt_assists: "tilasto", nt_points: "tilasto",
  liiga_debut: "ura", liiga_seasons: "ura", liiga_clubs: "ura", nhl_debut: "ura", nhl_draft_pick: "ura",
  played_for_club: "ura", wc_tournaments: "ura",
  has_nhl: "saavutus", has_stanley_cup: "saavutus", has_wc_gold: "saavutus", oly_gold: "saavutus",
  stanley_cups: "saavutus", wc_golds: "saavutus",
  birth: "tausta", height_cm: "tausta",
};

/** Maalivahtien attribuutit: vain kahden maalivahdin pareille. */
export const MV_ATTR = new Set(["liiga_gk_wins", "liiga_shutouts", "nhl_gk_wins", "nhl_shutouts"]);
/** Kenttäpelaajien attribuutit: vain kahden kenttäpelaajan pareille. */
export const KP_ATTR = new Set([
  "liiga_goals", "liiga_assists", "liiga_points", "nhl_goals", "nhl_assists", "nhl_points",
  "nt_goals", "nt_assists", "nt_points", "shoots",
]);

/** Seurakohtaiset (scope = seura) attribuutit seurateemoissa. */
export const SEURA_SCOPE_ATTR = ["liiga_games", "liiga_goals", "liiga_assists", "liiga_points", "liiga_gk_wins", "liiga_shutouts"];

const LIIGA_URA = ["liiga_games", "liiga_goals", "liiga_assists", "liiga_points", "liiga_gk_wins", "liiga_shutouts"];
const NHL = ["nhl_games", "nhl_goals", "nhl_assists", "nhl_points", "nhl_gk_wins", "nhl_shutouts", "nhl_debut", "nhl_draft_pick"];
const SAAVUTUS = ["has_nhl", "has_stanley_cup", "has_wc_gold", "oly_gold", "stanley_cups", "wc_golds"];
const TAUSTA = ["birth", "height_cm"];

export type Pooli =
  | { tapa: "kind"; kinds: string[]; rajaus?: (e: KEnt) => boolean }
  /** Pelaajat, joilla on entity_facts-rivejä (legendat). */
  | { tapa: "legendat" }
  /** Kaikki pelaajat, joilla on uran liiga_games. */
  | { tapa: "liiga" }
  /** Pelaajat, joilla on played_for-suhde seuraan. */
  | { tapa: "seura"; seura: string }
  /** Henkilöt, jotka on merkitty suomalaisiksi (celebrities.suomalainen). */
  | { tapa: "suomalaiset" };

export type Teema = {
  /** Paino yhdistelmäteemassa (oletus 1): Liiga-seurat 0,4, jotta seurakysymyksiä on noin kolmannes Liigasta. */
  paino?: number;
  /** Yhdistelmäteema (Yleistieto, Ihmiset, Urheilu): kysymykset arvotaan näistä perusteemoista (slugit), kukin oman
   *  poolinsa säännöillä. pooli ja attrs eivät silloin ole käytössä. */
  osat?: string[];
  /** Kuvat korteissa vain, jos teeman jokaisessa kysymyksessä on kuva (Heikki 20.11.2026: ei satunnaisesti).
   *  Yksikään nykyinen teema ei täytä ehtoa, joten kaikki ovat kuvattomia. */
  kuvat?: boolean;
  slug: string;
  nimi: string;
  ryhma: Ryhma;
  pooli: Pooli;
  attrs: string[];
  /** Hubin kortin kuvaton merkki (iso alkukirjain/lyhenne). */
  merkki?: string;
  /** false = teema näkyy (hubi, oma sivu, sivukartta) vain esikatselussa (Euroviisut ennen julkaisua). */
  julkaistu?: boolean;
  /** Kausiteema (Joulu): hubissa ja sivukartassa vain kauden aikana, muulloin sivu on noindex (lib/kausi.ts). */
  kausi?: Kausi;
  /** Lisärajaus, kun teema on osa Yleistietoa (myös Päivän Kumpi?): vain tunnetuimmat kohteet. Teeman oma
   *  kierros käyttää koko poolia. */
  yleinen?: (e: KEnt) => boolean;
  /** Ryhmä Yleistiedon arvonnassa, jos eri kuin hubin ryhmä. Yleistieto arpoo ensin ryhmän tasaisesti, joten Talous,
   *  Tiede ja Kirjat jakavat yhden ryhmän paikan eivätkä vie kolmannesta Päivän Kumpi?:sta (Heikki 10.12.2026). */
  yleinenRyhma?: Ryhma;
  /** Kortin nimi teeman sisällä, kun teema jo kertoo yhteisen alun (Harry Potter: "Harry Potter ja viisasten kivi" →
   *  "Viisasten kivi"). Koskee kortteja, listalausetta ja faktalausetta; kannan nimi ei muutu. */
  korttinimi?: (nimi: string) => string;
  /** Sama kohde (nimi) enintään kerran kierroksessa (Musiikki, Heikki 15.12.2026: sama kappale ei kahdesti, myös kun
   *  se on kannassa sekä Spotify-kappaleena että euroviisuna). Muissa teemoissa sama kohde saa esiintyä kahdesti. */
  kohdeKerran?: boolean;
  /** Kierroksen tavoitejakauma perheittäin (Musiikki): perhe, joka ei ole vielä tavoitteessaan, arvotaan ensin.
   *  Kovat rajat (tyyppi ≤ 3, perhe ≤ 2/3) ovat generaattorissa; tämä vain painottaa järjestystä. */
  perheTavoite?: Record<string, number>;
  /** Lähiteemojen tyypit kierroksen täydennykseen (Heikki 15.12.2026, sekoitussääntö 4): käytetään vasta, kun teeman
   *  omat tyypit ja visakysymykset eivät riitä kymmeneen sääntöjen puitteissa. */
  lahiteemat?: Array<{ slug: string; attrs: string[] }>;
  /** Parit, joita teemassa ei kysytä, koska vastauksen voi päätellä nimestä (Elokuvat: "Kummisetä" ja "Kummisetä II"). */
  parikielto?: (a: KEnt, b: KEnt) => boolean;
  /** Kuka saa kohdata kenet (Heikki 2.1.2027), kysymystyypeittäin; oletus "vapaa". Vain nykyinen peli (lib/kumpi15). */
  parisaanto?: Record<string, Parisaanto>;
  /** Aikaraja vuosina, kun teemassa on eri raja kuin muualla (lib/kumpi15/saannot.ts MAX_ERO). */
  maxErot?: Record<string, number>;
};

/** ryhma = molemmilla sama tunniste "pari:<ryhmä>" (fact_entities.tags, Cowork); ilman tunnistetta kohde jää pois.
 *  kotimaa = molemmat kotimaisia tai molemmat ulkomaisia. */
export type Parisaanto = "ryhma" | "kotimaa" | "vapaa";
const saanto = (s: Parisaanto, ...attrs: string[]): Record<string, Parisaanto> => Object.fromEntries(attrs.map((a) => [a, s]));

/** Tunnettuus 1–2 (1 = laajasti tunnettu, 3 = harvinaisempi). Puuttuva tunnettuus luetaan harvinaiseksi. */
export const tunnettu = (e: KEnt) => (e.v.tunnettuus ?? 3) <= 2;

/** Kortin nimi mahtuu: yli 18 merkin sana (laatu.ts MAX_SANA) ei mahdu korttiin @320. */
const nimiMahtuu = (e: KEnt) => e.nimi.split(/[\s\-–]+/).every((w) => w.length <= 18);

/** Elokuvasarjan yhteinen nimi: "Kummisetä II" ja "Kummisetä" → "kummisetä", "Avatar: The Way of Water" → "avatar".
 *  Pelkkä numero ("1917") on elokuvan nimi, ei järjestysnumero. */
function elokuvasarja(nimi: string): string {
  if (nimi.startsWith("Uuno ")) return "uuno";
  if (nimi.startsWith("Star Wars")) return "tähtien sota";
  return nimi.split(":")[0].replace(/\s+(\d|[IVX]+)$/, "").trim().toLowerCase();
}

/** Näkyykö teema: julkaistu tai esikatselu (VERCEL_ENV ≠ production). Kutsutaan vain palvelimella. */
export const teemaNakyvissa = (t: Teema) => t.julkaistu !== false || process.env.VERCEL_ENV !== "production";

/** Nostalgian kohde: kotimainen ja vuosi 1960–2005 (tv-sarja: alkamisvuosi). Sana yli 18 merkkiä ei mahdu korttiin @320. */
function nostalgiaKohde(e: KEnt): boolean {
  if (NOSTALGIA_VUOTONIMET.has(e.nimi) || !e.nimi.split(/[\s\-–]+/).every((w) => w.length <= 18)) return false;
  const vuosi = e.v.tv_start_year ?? e.v.film_year ?? e.v.esc_year ?? e.v.year;
  if (vuosi === undefined || vuosi < NOSTALGIA_ALKU || vuosi > NOSTALGIA_LOPPU) return false;
  if (e.kind === "tv_series") return e.tags.includes("kotimainen");
  if (e.kind === "film") return e.tags.includes("suomalainen");
  if (e.kind === "eurovision_entry") return e.ryhma === "euroviisut";
  return e.ryhma === "historia";
}

/** Perusteemat: yksi pooli ja omat attribuutit. Hubissa näkyvät Suomi, Luonto, Maailma, Legendat ja Liiga; muut ovat
 *  yhdistelmäteemojen osia (Heikki 20.11.2026: kokoelma tiivistetään, jotta kierroksessa on vaihtelua). */
export const PERUSTEEMAT: Teema[] = [
  {
    slug: "suomikiekon-legendat", nimi: "Suomikiekon legendat", ryhma: "jaakiekko", pooli: { tapa: "legendat" },
    // Järjestys ratkaisee vain hubin tietorivin (kolme ensimmäistä avainsanaa): legendoille ominaiset ensin.
    attrs: [...new Set(["stanley_cups", "wc_golds", "nhl_points", ...SAAVUTUS, ...NHL, ...LIIGA_URA, "liiga_debut", "liiga_seasons", "nt_games", "nt_points", ...TAUSTA])],
  },
  {
    slug: "liiga-pelaajat", nimi: "Liiga", ryhma: "jaakiekko", pooli: { tapa: "liiga" },
    attrs: [...LIIGA_URA, "liiga_debut", "liiga_seasons", "liiga_clubs", "played_for_club", ...TAUSTA],
  },
  /* Liigan 17 nykyistä seuraa (Cowork 20.11.2026). founded_hockey jää pois: perustamisvuosi on osalla emoseuran
     (JYP, HPK) tai edeltäjän vuosi (Kiekko-Espoo, Pelicans, Tappara-nimi 1955), joten vertailu ei ole yksiselitteinen. */
  {
    slug: "liiga-seurat", nimi: "Liiga-seurat", ryhma: "jaakiekko", paino: 0.4,
    pooli: { tapa: "kind", kinds: ["team"], rajaus: (e) => e.ryhma === "liiga" },
    attrs: ["titles", "has_title", "first_title_year", "latest_title_year", "home_capacity", "is_founding_member", "liiga_since", "city_pop"],
  },
  /* MM-attribuutit (Heikki 22.11.2026) ovat vain osalla urheilijoista: pari arvotaan vain niistä, joilla arvo on
     (kelpaa() generaattorissa), puuttuvaa ei lueta nollaksi. Kannassa oleva 0 MM-kultaa on oikea arvo (mitalisti ilman kultaa). */
  { slug: "olympiavoittajat", nimi: "Olympiavoittajat", ryhma: "urheilu", pooli: { tapa: "kind", kinds: ["person"] },
    attrs: ["oly_golds", "oly_medals", "oly_games", "wch_golds", "wch_medals"],
    parisaanto: saanto("ryhma", "oly_golds", "oly_medals", "oly_games", "wch_golds", "wch_medals") },
  /* SM-sarjat (Heikki 23.11.2026, URHEILU_SEURAMESTARUUDET_2026_11_23): koris-, lentis-, pesis- ja jalkapalloseurojen
     miesten Suomen mestaruudet. Laji on aina kysymyksessä, ja kukin attribuutti on vain oman lajinsa seuroilla, joten
     pari on aina saman lajin seurat. Viimeisin mestaruus vain seuroilla, joilla mestaruus on. */
  {
    slug: "sm-seurat", nimi: "SM-sarjat", ryhma: "urheilu",
    pooli: { tapa: "kind", kinds: ["team"], rajaus: (e) => SM_SARJAT.includes(e.ryhma ?? "") },
    attrs: ["koripallo_titles_m", "lentopallo_titles_m", "pesapallo_titles_m", "jalkapallo_titles_m",
      "koripallo_latest_title_m", "lentopallo_latest_title_m", "pesapallo_latest_title_m", "jalkapallo_latest_title_m"],
  },
  { slug: "f1", nimi: "F1", ryhma: "urheilu", pooli: { tapa: "kind", kinds: ["person"] }, attrs: ["f1_titles", "f1_wins", "f1_poles"] },
  /* Jalkapallo pois (Heikki 20.11.2026), kunnes kannassa on selvästi enemmän legendoja kuin nykypelaajia.
     Kaupungit ja maakunnat yhdeksi Suomi-teemaksi (Heikki 20.11.), kunnes niistä on enemmän erilaista dataa. */
  /* Kunnista vain yleiseen joukkoon merkityt (tags "yleinen", Cowork 26.11.2026, KUNNAT_VAKILUVUT_2026_11_26): kaikki
     308 kuntaa ovat kannassa maakuntaformaatteja varten. Maakunnat (region) kaikki. */
  { slug: "suomi", nimi: "Suomi", ryhma: "suomi", pooli: { tapa: "kind", kinds: ["city", "region"], rajaus: (e) => e.kind !== "city" || e.tags.includes("yleinen") }, attrs: ["population", "founded_year", "region_pop", "region_area"],
    // Täydennys (Heikki 15.12.2026): kaupunkien lähiteema = majakoiden rakennusvuodet (maakunnat ovat jo teemassa).
    lahiteemat: [{ slug: "luonto", attrs: ["lh_built"] }] },
  /* Luonto ja Maailma yhtenä teemana kumpikin (Heikki 20.11.2026): yksin järvet "eivät kanna", ja yhdistettynä
     kysymyksiin tulee vaihtelua. Luonnossa järvet ja joet vain Suomesta (tags "suomi"), maailman järvet ja joet
     Maailmassa. Pooli on kindien yhdiste; kukin kysymys vertaa vain saman attribuutin kohteita. */
  {
    slug: "luonto", nimi: "Luonto", ryhma: "luonto",
    pooli: { tapa: "kind", kinds: ["lake", "river", "park", "lighthouse", "fell", "species"], rajaus: (e) => (e.kind !== "lake" && e.kind !== "river") || suomenVesi(e) },
    // Eläimet (Cowork 20.11.2026): elinikä ja kanta verrataan vain saman mittarin lajien kesken (metric: pisin_todettu /
    // tyypillinen, paria / yksilöä), ks. mittaritSopivat generaattorissa. Huippunopeus (Cowork 6.12.2026, 42 lajia) samoin:
    // metric juosten / uiden / lentaen / syoksyssa (asetettu 10.12.2026 display_valuen perusteella), joten valas ei kohtaa
    // haukan syöksyä.
    attrs: ["area_km2", "river_length", "height_m", "park_area_km2", "park_founded", "park_visits", "lh_built", "lh_height_m",
      "length_cm", "species_weight_kg", "lifespan_years", "wingspan_cm", "speed_kmh", "population_fi",
      // Lisääntyminen, muuttolinnut ja järvien rantaviiva (Heikki 2.1.2027).
      "gestation_days", "litter_size", "birth_weight_kg", "spring_arrival_doy", "shoreline_km"],
    parisaanto: saanto("ryhma", "species_weight_kg", "length_cm", "lifespan_years", "population_fi"),
  },
  {
    slug: "maailma", nimi: "Maailma", ryhma: "maailma",
    pooli: { tapa: "kind", kinds: ["country", "mountain", "lake", "river"], rajaus: (e) => (e.kind !== "lake" && e.kind !== "river") || !suomenVesi(e) },
    // Maiden lisätiedot (Heikki 26.11.2026, MAAT_DATA_2026_11_26): EU- ja Nato-vuosi vain jäsenmailla ja korkein kohta
    // 118 maalla, joten näissä pari on aina kaksi jäsenmaata tai kaksi maata, joilla tieto on.
    attrs: ["country_area", "country_pop", "gdp_per_capita", "life_expectancy", "country_highpoint", "eu_join_year", "nato_join_year",
      "mountain_height", "area_km2", "river_length"],
  },
  /* Musiikki (Heikki 24.11.2026, VIIHDE_ERA3_SPOTIFY_2026_11_23): kappaleiden Spotify-kuuntelut Suomessa ja maailmalla
     (kind song) sekä yhtyeiden perustamisvuodet (kind artist). music_sales_fi on kannassa pois käytöstä. Kukin attribuutti
     on vain osalla kohteista, joten pari on aina kaksi kappaletta tai kaksi yhtyettä.
     Monipuolistus (Heikki 15.12.2026): lisäksi Euroviisut (edustus- ja voittovuosi, finaalisija; kind eurovision_entry,
     voittajista vain tunnetuimmat kuten Euroviisut-teemassa) ja kappaleen ilmestymisvuosi (song_year). Tavoitejakauma
     Spotify 2, Euroviisut 3, kappaleen ikä 2, yhtyeen perustaminen 2 (+ visapari, jos sellaisia on). */
  {
    // Kappaleen nimessä on esittäjä ja nimi ("Gettomasa: Shamppanjadieetillä"): sana yli 18 merkkiä (laatu.ts MAX_SANA)
    // ei mahdu korttiin @320, joten tällainen kappale jää pois.
    slug: "musiikki", nimi: "Musiikki", ryhma: "viihde",
    pooli: {
      tapa: "kind", kinds: ["song", "artist", "eurovision_entry"],
      rajaus: (e) => e.nimi.split(/[\s\-–]+/).every((w) => w.length <= 18)
        && (e.kind !== "eurovision_entry" || e.ryhma !== "euroviisut-voittajat" || (e.v.tunnettuus ?? 3) <= 2),
    },
    // Kappaleen ikä (song_year) vain joulukauden ajan: kaikki vuodelliset kappaleet ovat joululauluja (Heikki 15.12.2026).
    // Getterit lasketaan pyynnön hetkellä, joten vaihto 1.1. ei vaadi julkaisua.
    get attrs() { return musiikinAttrs(); },
    parisaanto: saanto("kotimaa", "band_founded"),
    kohdeKerran: true,
    get perheTavoite() { return musiikinPerheTavoite(); },
  },
  /* Euroviisut (Heikki 28.11.2026): Suomen edustajien finaalisijat ja edustusvuodet (group_key euroviisut) sekä kaikkien
     voittajien voittovuodet (euroviisut-voittajat + Lordi). Kukin attribuutti on vain osalla kohteista, joten pari on aina
     kaksi Suomen finaalikappaletta, kaksi Suomen edustajaa tai kaksi voittajaa. Pisteitä ei verrata (pisteytys muuttunut
     moneen kertaan), eikä semifinaalisijoja (eri semifinaalit). Julkaistaan yhdessä Euroviisut-kokoelman kanssa. */
  {
    slug: "euroviisut", nimi: "Euroviisut", ryhma: "viihde", julkaistu: EUROVIISUT_JULKAISTU,
    // Voittajista vain tunnetuimmat (tunnettuus 1–2, 56 + Lordi): 1950–70-lukujen harvinaisemmat voittajat ovat
    // suomalaiselle pelaajalle pelkkää arvausta. Suomen edustajat kaikki.
    pooli: { tapa: "kind", kinds: ["eurovision_entry"], rajaus: (e) => e.ryhma !== "euroviisut-voittajat" || (e.v.tunnettuus ?? 3) <= 2 },
    attrs: ["esc_final_place", "esc_year", "esc_win_year"],
  },
  // Syntymäpaikka (Heikki 24.11.2026): born_in-suhteet, kysymys "Kumpi heistä on syntynyt Tampereella?".
  { slug: "tunnetut-suomalaiset", nimi: "Tunnetut suomalaiset", ryhma: "ihmiset", pooli: { tapa: "suomalaiset" }, attrs: ["birth", "born_in_city"] },
  /* Historia (Heikki 26.11.2026): tapahtumat (kind event, group_key historia), attribuutti year. Saman vuoden parit
     eivät synny (tasapeli ja min_gap 2), eikä saman aiheen alku ja loppu ("maailmansota alkoi / päättyi") muodosta paria
     (samaAihe generaattorissa). */
  {
    slug: "historia", nimi: "Historia", ryhma: "historia",
    // Nimen sana yli 18 merkkiä ("F1-maailmanmestaruuden", laatu.ts MAX_SANA) ei mahdu korttiin @320: jää pois kuten Musiikissa.
    pooli: { tapa: "kind", kinds: ["event"], rajaus: (e) => historiaTapahtuma(e) && e.nimi.split(/[\s\-–]+/).every((w) => w.length <= 18) },
    attrs: ["year"], parisaanto: saanto("ryhma", "year"),
  },
  /* Suomen historia (Heikki 26.11.2026): sama pooli, ensimmäinen tagi "suomi" (tagit: suomi/maailma + aihe). */
  {
    slug: "suomen-historia", nimi: "Suomen historia", ryhma: "historia",
    pooli: { tapa: "kind", kinds: ["event"], rajaus: (e) => historiaTapahtuma(e) && e.tags[0] === "suomi" && e.nimi.split(/[\s\-–]+/).every((w) => w.length <= 18) },
    attrs: ["year"], parisaanto: saanto("ryhma", "year"),
  },
  /* Nostalgia (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu" §2): "Kumpi tuli ensin?" kotimaisista tv-sarjoista
     (alkamisvuosi), elokuvista, Suomen euroviisuedustajista ja historian tapahtumista 1960–2005. Kukin attribuutti on vain
     oman lajinsa kohteilla, joten pari on aina kaksi sarjaa, kaksi elokuvaa, kaksi edustajaa tai kaksi tapahtumaa; saman
     vuoden pareja ei synny (generate: ei tasapelejä). Aikamatkan omat vuosikortit eivät ole mukana (Heikki 8.12.: ei
     Kumpi?:hin). Nostalgiavisoissa esiintyvät kohteet pois (NOSTALGIA_VUOTONIMET). Julkaistaan kokoelman kanssa. */
  {
    slug: "nostalgia", nimi: "Nostalgia", ryhma: "viihde", julkaistu: NOSTALGIA_JULKAISTU,
    pooli: { tapa: "kind", kinds: ["tv_series", "film", "eurovision_entry", "event"], rajaus: nostalgiaKohde },
    attrs: ["tv_start_year", "film_year", "esc_year", "year", "film_viewers_fi", "tv_run_years", "tv_episodes"],
    parisaanto: saanto("ryhma", "year"),
  },
  { slug: "politiikka", nimi: "Politiikka", ryhma: "ihmiset", pooli: { tapa: "kind", kinds: ["person"] }, attrs: ["mp_first_year", "mp_years", "pm_days", "pm_start", "pres_start"] },
  /* Yritykset (Talous-ryhmä; nimi ei toista ryhmän merkkiä), Tiede ja Kirjat (Cowork 6.12.2026, YRITYKSET_KEKSINNOT_ELAIMET_KIRJAT; Heikki 10.12.2026): vuosivertailut,
     saman vuoden pareja ei synny (generate: ei tasapelejä). Yleistiedossa vain tunnettuus 1–2; oma kierros koko pooli.
     Suomalaiset yritykset tagilla "suomalainen" (kirjoja ja keksintöjä on Suomesta liian vähän omaksi kierrokseksi). */
  { slug: "yritykset", nimi: "Yritykset", ryhma: "talous", pooli: { tapa: "kind", kinds: ["company"] }, attrs: ["company_founded"], parisaanto: saanto("kotimaa", "company_founded"), yleinen: tunnettu, yleinenRyhma: "tiede" },
  {
    slug: "suomalaiset-yritykset", nimi: "Suomalaiset yritykset", ryhma: "talous",
    pooli: { tapa: "kind", kinds: ["company"], rajaus: (e) => e.tags.includes("suomalainen") }, attrs: ["company_founded"],
  },
  { slug: "tiede", nimi: "Tiede", ryhma: "tiede", pooli: { tapa: "kind", kinds: ["invention"] }, attrs: ["invention_year"], yleinen: tunnettu, yleinenRyhma: "tiede" },
  // Sarjojen jatko-osat (tagi jatko-osa, Harry Potter 2–7) vain oman teemansa kierroksissa: Kirjoissa sarjan kirjojen
  // keskinäinen järjestys olisi sarjan tuntemista, ei kirjallisuuden yleistietoa.
  { slug: "kirjat", nimi: "Kirjat", ryhma: "kulttuuri", pooli: { tapa: "kind", kinds: ["book"], rajaus: (e) => !e.tags.includes("jatko-osa") }, attrs: ["book_year", "book_languages"], parisaanto: saanto("kotimaa", "book_year", "book_author"), yleinen: tunnettu, yleinenRyhma: "tiede" },
  /* Harry Potter (Heikki 12.12.2026): kirjojen ja elokuvien ilmestymisvuodet, elokuvien pituudet (film_runtime, BBFC) ja
     näyttelijöiden iät (birth, ero 1–10 vuotta) sekä Harry Potter -visan kysymykset Kumpi?-muodossa. Kohteet tagilla
     harry-potter. Kortissa nimi ilman "Harry Potter ja" -alkua. */
  {
    slug: "harry-potter", nimi: "Harry Potter", ryhma: "viihde", julkaistu: HARRY_POTTER_JULKAISTU,
    pooli: { tapa: "kind", kinds: ["film", "book", "person"], rajaus: (e) => e.tags.includes("harry-potter") },
    attrs: ["book_year", "film_year", "film_runtime", "birth"],
    korttinimi: (n) => {
      const t = n.replace(/^Harry Potter ja /, "");
      return t.charAt(0).toUpperCase() + t.slice(1);
    },
  },
  /* Joulu (Cowork + Heikki 13.12.2026): joululaulujen ja jouluelokuvien ilmestymisvuodet, elokuvien lipputulot, joulun ja
     vuodenvaihteen perinteiden alkuvuodet (tagi joulu) sekä maat, joissa uusi vuosi alkaa ennen Suomea tai sen jälkeen.
     Kukin attribuutti on vain oman lajinsa kohteilla. Ei osana Yleistietoa. */
  {
    slug: "joulu", nimi: "Joulu", ryhma: "kulttuuri", julkaistu: JOULUPELIT_JULKAISTU, kausi: JOULUKAUSI,
    pooli: { tapa: "kind", kinds: ["song", "film", "event", "country"], rajaus: (e) => e.tags.includes("joulu") || (e.kind === "country" && e.v.uusivuosi_utc !== undefined) },
    attrs: ["song_year", "film_year", "film_box_usd", "year", "uusivuosi_utc"],
  },
  /* TV-sarjat, Elokuvat ja Jalkapallo (Heikki 24.12.2026): kokoelmien omat teemat. Eivät ole osa Yleistietoa, joten Päivän
     Kumpi? pysyy ennallaan. Politiikka (yllä) nousi samalla Yleistiedon osasta omaksi teemakseen. */
  /* Kotimaisista sarjoista tunnettuus 1–2. Ulkomaisilla sarjoilla ei ole tunnettuutta: ne on valittu kantaan tunnettuina. */
  {
    slug: "tv-sarjat", nimi: "TV-sarjat", ryhma: "viihde",
    pooli: { tapa: "kind", kinds: ["tv_series"], rajaus: (e) => (e.v.tunnettuus ?? 1) <= 2 && nimiMahtuu(e) },
    attrs: ["tv_start_year", "tv_seasons", "tv_episodes", "tv_run_years"],
    parisaanto: saanto("kotimaa", "tv_start_year", "tv_seasons", "tv_episodes", "tv_run_years"),
  },
  /* Jouluelokuvat ovat Joulu-teemassa ja Harry Potterin jatko-osat omassaan. */
  {
    slug: "elokuvat", nimi: "Elokuvat", ryhma: "viihde",
    pooli: { tapa: "kind", kinds: ["film"], rajaus: (e) => !e.tags.includes("joulu") && !e.tags.includes("jatko-osa") && nimiMahtuu(e) },
    attrs: ["film_year", "film_oscars", "film_box_usd", "film_viewers_fi"],
    parisaanto: saanto("kotimaa", "film_year"),
    parikielto: (a, b) => elokuvasarja(a.nimi) === elokuvasarja(b.nimi),
  },
  /* Osalta pelaajista (Pelé, Maradona) puuttuu tagi, joten pelaajan tunnistaa myös maaottelutiedosta.
     Pelaajista vain uransa lopettaneet: data.ts jättää pois luvut, jotka vielä muuttuvat (Heikki 20.11.2026). Viimeisin
     mestaruusvuosi on neljäs tyyppi, jotta kierroksessa ei tarvita saman tyypin toistoa. */
  {
    slug: "jalkapallo", nimi: "Jalkapallo", ryhma: "urheilu",
    pooli: { tapa: "kind", kinds: ["person", "team"], rajaus: (e) => e.tags.includes("jalkapallo") || e.v.fb_caps !== undefined },
    attrs: ["fb_caps", "fb_intl_goals", "jalkapallo_titles_m", "jalkapallo_latest_title_m"],
    parisaanto: saanto("ryhma", "fb_caps", "fb_intl_goals"),
  },
  /* Kumpi?:n vaihtelu (Heikki 2.1.2027, auditin vaihe 1): aiheita täydentävät teemat. Vain aiheiden osina
     (lib/kumpi15/aiheet.ts), eivät Yleistiedossa. */
  {
    slug: "hallitsijat", nimi: "Hallitsijat ja vaikuttajat", ryhma: "historia",
    pooli: { tapa: "kind", kinds: ["person"], rajaus: (e) => e.v.reign_years !== undefined || e.ryhma === "historian-henkilot" },
    attrs: ["reign_years", "reign_start_year", "person_birth_year"],
    parisaanto: saanto("ryhma", "reign_years", "reign_start_year", "person_birth_year"),
  },
  { slug: "sodat", nimi: "Sodat", ryhma: "historia", pooli: { tapa: "kind", kinds: ["war"] }, attrs: ["war_duration_years"] },
  { slug: "maalaukset", nimi: "Maalaukset", ryhma: "kulttuuri", pooli: { tapa: "kind", kinds: ["painting"] }, attrs: ["painting_year", "painting_height_cm"], parisaanto: saanto("kotimaa", "painting_year") },
  {
    slug: "kulttuurihenkilot", nimi: "Kulttuurihenkilöt", ryhma: "kulttuuri",
    pooli: { tapa: "kind", kinds: ["person"], rajaus: (e) => ["kulttuurihenkilot", "kirjailijat", "muusikot"].includes(e.ryhma ?? "") },
    attrs: ["person_birth_year"], parisaanto: saanto("ryhma", "person_birth_year"), maxErot: { person_birth_year: 100 },
  },
  { slug: "alkuaineet", nimi: "Alkuaineet", ryhma: "tiede", pooli: { tapa: "kind", kinds: ["element"] }, attrs: ["element_melting_c", "element_density", "element_crust_ppm"] },
  { slug: "taivaankappaleet", nimi: "Taivaankappaleet", ryhma: "tiede", pooli: { tapa: "kind", kinds: ["celestial_body"] }, attrs: ["body_diameter_km"] },
  {
    slug: "nahtavyydet", nimi: "Nähtävyydet", ryhma: "maailma", pooli: { tapa: "kind", kinds: ["attraction"] },
    attrs: ["landmark_height_m", "landmark_year", "landmark_dist_hki_km", "landmark_lat"],
  },
  { slug: "euroviisumaat", nimi: "Euroviisumaat", ryhma: "viihde", pooli: { tapa: "kind", kinds: ["country"] }, attrs: ["esc_country_entries", "esc_country_wins"] },
  { slug: "futismaat", nimi: "Jalkapallomaat", ryhma: "urheilu", pooli: { tapa: "kind", kinds: ["country"] }, attrs: ["fb_wc_appearances"] },
  { slug: "pyhat", nimi: "Pyhät", ryhma: "kulttuuri", pooli: { tapa: "kind", kinds: ["holiday"] }, attrs: ["holiday_doy"] },
];


const sekoitus = (slug: string, nimi: string, ryhma: Ryhma, osat: string[]): Teema => ({
  slug, nimi, ryhma, osat, pooli: { tapa: "kind", kinds: [] }, attrs: [],
});

/** Yleistiedon osat: kaikki perusteemat. Jääkiekkoa enintään 2/10 ja kustakin muusta ryhmästä enintään 3/10. */
export const YLEISTIETO_OSAT = ["suomi", "luonto", "maailma", "tunnetut-suomalaiset", "politiikka", "olympiavoittajat", "f1", "suomikiekon-legendat", "liiga-pelaajat", "liiga-seurat", "historia",
  "yritykset", "tiede", "kirjat"];

/** Hubin seitsemän riviä (Heikki 20.11.2026) + Oma seura. Järjestys hubissa tulee RYHMAT-listasta. */
export const TEEMAT: Teema[] = [
  sekoitus("yleistieto", "Yleistieto", "yleistieto", YLEISTIETO_OSAT),
  PERUSTEEMAT.find((t) => t.slug === "suomi")!,
  PERUSTEEMAT.find((t) => t.slug === "luonto")!,
  sekoitus("urheilu", "Urheilu", "urheilu", ["olympiavoittajat", "f1", "sm-seurat"]),
  PERUSTEEMAT.find((t) => t.slug === "suomikiekon-legendat")!,
  /* Liiga = pelaajat + seurat (Heikki 21.11.2026: Coworkin seuradata). Slug pysyy "liiga" (sivu, visakysymykset). */
  sekoitus("liiga", "Liiga", "jaakiekko", ["liiga-pelaajat", "liiga-seurat"]),
  PERUSTEEMAT.find((t) => t.slug === "jalkapallo")!,
  PERUSTEEMAT.find((t) => t.slug === "maailma")!,
  sekoitus("ihmiset", "Ihmiset", "ihmiset", ["tunnetut-suomalaiset", "politiikka"]),
  PERUSTEEMAT.find((t) => t.slug === "politiikka")!,
  PERUSTEEMAT.find((t) => t.slug === "historia")!,
  PERUSTEEMAT.find((t) => t.slug === "suomen-historia")!,
  PERUSTEEMAT.find((t) => t.slug === "musiikki")!,
  PERUSTEEMAT.find((t) => t.slug === "euroviisut")!,
  PERUSTEEMAT.find((t) => t.slug === "tv-sarjat")!,
  PERUSTEEMAT.find((t) => t.slug === "elokuvat")!,
  PERUSTEEMAT.find((t) => t.slug === "nostalgia")!,
  PERUSTEEMAT.find((t) => t.slug === "harry-potter")!,
  PERUSTEEMAT.find((t) => t.slug === "yritykset")!,
  PERUSTEEMAT.find((t) => t.slug === "suomalaiset-yritykset")!,
  PERUSTEEMAT.find((t) => t.slug === "tiede")!,
  PERUSTEEMAT.find((t) => t.slug === "kirjat")!,
  PERUSTEEMAT.find((t) => t.slug === "joulu")!,
];

/** Ryhmän enimmäismäärä yhdistelmäkierroksessa (Yleistieto). */
export const RYHMAN_MAKSIMI: Partial<Record<Ryhma, number>> = { jaakiekko: 2 };
export const RYHMAN_OLETUSMAKSIMI = 3;

/** Liigaseurat (Oma seura -valinta ja /kumpi/seura/[seura]). Nimi = fact_attributes.scope ja fact_entities.name. */
export const SEURAT: Array<{ slug: string; nimi: string }> = [
  { slug: "assat", nimi: "Ässät" },
  { slug: "hifk", nimi: "HIFK" },
  { slug: "hpk", nimi: "HPK" },
  { slug: "ilves", nimi: "Ilves" },
  { slug: "jokerit", nimi: "Jokerit" },
  { slug: "jukurit", nimi: "Jukurit" },
  { slug: "jyp", nimi: "JYP" },
  { slug: "kalpa", nimi: "KalPa" },
  { slug: "karpat", nimi: "Kärpät" },
  { slug: "kiekko-espoo", nimi: "Kiekko-Espoo" },
  { slug: "kookoo", nimi: "KooKoo" },
  { slug: "lukko", nimi: "Lukko" },
  { slug: "pelicans", nimi: "Pelicans" },
  { slug: "saipa", nimi: "SaiPa" },
  { slug: "sport", nimi: "Sport" },
  { slug: "tappara", nimi: "Tappara" },
  { slug: "tps", nimi: "TPS" },
];

export function seuraTeema(slug: string): Teema | null {
  const s = SEURAT.find((x) => x.slug === slug);
  if (!s) return null;
  return {
    slug: `seura-${s.slug}`,
    nimi: s.nimi,
    ryhma: "jaakiekko",
    pooli: { tapa: "seura", seura: s.nimi },
    // Seurakohtaiset tilastot (scope = seura, kysymykseen seuran inessiivi) + uran kaudet, seurat, debyytti ja tausta.
    attrs: [...SEURA_SCOPE_ATTR.map((k) => `${k}@seura`), "liiga_debut", "liiga_seasons", "liiga_clubs", ...TAUSTA],
  };
}

/** Hubin teema slugilla (sivut /kumpi/[teema]). */
export const teemaSlugilla = (slug: string): Teema | null => TEEMAT.find((t) => t.slug === slug) ?? null;

/** Mikä tahansa teema (myös yhdistelmän osa ja seura) slugilla: generaattori ja laatuportti. */
export function mikaTahansaTeema(slug: string): Teema | null {
  if (slug.startsWith("seura-")) return seuraTeema(slug.slice(6));
  return TEEMAT.find((t) => t.slug === slug) ?? PERUSTEEMAT.find((t) => t.slug === slug) ?? null;
}

/** Kaikki pelattavat teemat (hubin teemat + seurat) laatuporttia varten. */
export const KAIKKI_TEEMAT = (): Teema[] => [...TEEMAT, ...SEURAT.map((s) => seuraTeema(s.slug)!)];

export const onKiekko = (t: Teema) => t.ryhma === "jaakiekko";
