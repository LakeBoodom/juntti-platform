// VISAN TASO (ehdotusmalli, kierros 2, Heikki 30.12.2026). Yleisen pelin jälkeen ei ehdoteta kapeaa visaa, joten jokaisella visalla on
// taso: yleinen (laji, sarja, maajoukkue, aikakausi, ilmiö, aihepiiri) tai kohde (yksi seura, henkilö, paikka, teos, tapahtuma tai
// eläinlaji). Taso johdetaan kannan tiedoista, joten uusi visa saa sen itsestään. POIKKEUKSET = visat, joiden tiedoista tasoa ei näe.
import { visanKoti } from "@/lib/visanKokoelma";
import type { Visarivi } from "@/lib/visa3/samasta";

export type Kohdetyyppi = "seura" | "henkilo" | "paikka" | "teos" | "tapahtuma" | "laji";
export type Taso = { taso: "yleinen" } | { taso: "kohde"; tyyppi: Kohdetyyppi; /** Sama seura, artisti tai kaupunki tulee riville kerran. */ avain: string };

export const KOHDETYYPIN_NIMI: Record<Kohdetyyppi, string> = { seura: "seura", henkilo: "henkilö tai artisti", paikka: "kaupunki tai paikka", teos: "teos", tapahtuma: "tapahtuma", laji: "eläinlaji" };

/** Päättyneet kertatapahtumat: tapahtuman viimeinen päivä. Sen jälkeen visa tulee vasta muiden kohdevisojen perään. */
const PAATTYY: Record<string, string> = { "jalkapallon-mm-kisat-2026": "2026-07-19", "ilosaarirock-tietovisa": "2026-07-19", "italia-1990-mm-kisat": "1990-07-08" };

const POIKKEUKSET: Record<string, Kohdetyyppi | "yleinen"> = {
  /* Musiikki: kokoavat visat, joilla on artistivisojen tagi. */
  "suomirock-80-luvulla": "yleinen",
  /* TV: ohjelmatyyppejä kokoavat visat ja sarja ilman lajityypin tagia. */
  "suomalaiset-sketsiklassikot": "yleinen", "ulkomaiset-tv-sarjat-joita-suomi-katsoi": "yleinen", "tv-visailujen-kulta-aika": "yleinen", "pikku-kakkonen-ja-lapsuuden-tv": "yleinen",
  "tv-sarjojen-sekavisa": "yleinen", "elokuvien-sekavisa": "yleinen",
  /* Urheilu: yksittäiset kisat, kiertueen osakilpailut ja paikat. */
  "hangon-regatta-tietovisa": "tapahtuma", "kuninkuusravit-tietovisa": "tapahtuma", "kalevan-kisat-tietovisa": "tapahtuma", "elaintarhan-ajot": "tapahtuma", "lahti-salpausselan-kisat": "tapahtuma",
  "tampereen-classic": "tapahtuma", "suomen-mm-ralli-jyvaskyla": "tapahtuma", "neljan-maen-turnaus-visa": "tapahtuma", "us-open-tennis-visa": "tapahtuma", "the-open-golfin-vanhin-major": "tapahtuma",
  "dartsin-mm-kisat-visa": "tapahtuma", "helsingin-olympiastadion": "paikka", "suomalaiset-euroopassa-hjk": "seura", "jalkapallon-mm-kisat-2026": "tapahtuma", "italia-1990-mm-kisat": "tapahtuma",
  /* Kulttuuri ja historia: yhden ihmisen, teoksen tai paikan visat. */
  "jean-sibelius-saveltaja-ja-kansallinen-ikoni": "henkilo", "alvar-aalto-tiedatko-mestarin": "henkilo", "helene-schjerfbeck-elama-ja-taide": "henkilo", "muumit-tove-jansson-visa": "teos",
  "kalevala-tunnetko-kansalliseepoksemme": "teos", "mannerheim-visa": "henkilo", "suomenlinna-visa": "paikka", "eduskuntatalo-graniittia-pylvaita-ja-salaisia-istuntoja": "yleinen",
  "lohjan-joulu-menneen-ajan-joulumarkkinat": "tapahtuma",
  /* Maantieto: "matkakohteet"-tagissa on myös kokoavia visoja. */
  "valimeren-saaret-visa-tunnetko-saaristot": "yleinen", "suomen-majakat": "yleinen",
  /* Luonto: yhden lajin visat. */
  "saimaan-norppa": "laji", "tiedatko-metsosta-kaiken": "laji", "kuikka-visa": "laji", "naali-tunturien-salaperainen-kettu": "laji", "merikotka-visa": "laji", "karhu-suomen-metsien-kuningas": "laji",
  /* Kaupungit: kokoava visa ja huvipuistot, eläintarha. */
  "suomen-kaupunkien-sekavisa": "yleinen", "korkeasaari-tietovisa": "paikka", "linnanmaki-huvipuisto": "paikka", "sarkanniemi-huvipuisto": "paikka", "kesateatterit-tietovisa": "yleinen",
};

const SEURATAGIT = new Set(["liigaseurat", "mestis", "derbyt", "valioliigan-seurat", "suurseurat"]);
/** Näissä lajeissa paikkakunta tarkoittaa seuraa. */
const JOUKKUELAJIT = new Set(["koripallo", "salibandy", "lentopallo", "jaapallo", "kasipallo"]);
const ARTISTITAGIT = new Set(["suomipop", "suomirap", "suomirock", "rap-hiphop", "pop-supertahdet", "musiikki-ilmiot"]);

function tyyppi(v: Visarivi): Kohdetyyppi | null {
  const poikkeus = POIKKEUKSET[v.slug ?? ""];
  if (poikkeus) return poikkeus === "yleinen" ? null : poikkeus;
  const tagit = v.section_tags ?? [], on = (t: Set<string>) => tagit.some((x) => t.has(x));
  if (visanKoti(v).key === "tunnetut-henkilot" || v.category === "henkilö") return "henkilo";
  if (on(SEURATAGIT) || (on(JOUKKUELAJIT) && v.paikkakunnat?.length)) return "seura";
  if (v.category === "tv-sarjat") return "teos";
  if (v.category === "elokuvat") return tagit.includes("ohjaajat") ? "henkilo" : "teos";
  if (v.category === "musiikki" && on(ARTISTITAGIT)) return "henkilo";
  /* Musiikin visa ilman osiota on sekavisa tai festivaali; festivaalilla on paikkakunta. */
  if ((v.category === "musiikki" || v.category === "kulttuuri" || v.category === "yleistieto") && !tagit.length && !/sekavisa/.test(v.slug ?? "") && (v.paikkakunnat?.length || /juhlat/.test(v.slug ?? ""))) return "tapahtuma";
  if (v.category === "kaupungit") return "paikka";
  if (tagit.includes("matkakohteet")) return "paikka";
  return null;
}

/** "Helsinki – maamerkit ja historia" → helsinki, "HIFK" → hifk. */
const nimenAlku = (v: Visarivi) => (v.display_title ?? v.title).split(/ [–-] |:/)[0].trim().toLowerCase();

export function visanTaso(v: Visarivi): Taso {
  const t = tyyppi(v);
  return t ? { taso: "kohde", tyyppi: t, avain: `${t}:${t === "paikka" && v.paikkakunnat?.length ? v.paikkakunnat[0] : nimenAlku(v)}` } : { taso: "yleinen" };
}
export const onPaattynyt = (v: Visarivi, iso: string) => (PAATTYY[v.slug ?? ""] ?? iso) < iso;
