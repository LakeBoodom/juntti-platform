// KARTTAPASSI (Karttapelit 2.4, CD-paketti 17.12.2026) — montako eri karttapeliä pelaaja on pelannut loppuun tänään
// tässä selaimessa. Ei kirjautumista eikä palvelinta: yksi localStorage-avain, ja tallennuksen estyessä pelaaminen
// jatkuu normaalisti (kaikki kutsut ovat try/catchin sisällä).
//
// Merkintä tulee, kun kierros päättyy: ratkaistu, yritykset loppuivat tai paljastus/luovutus (myös nollatulos).
// Keskeytys tai kortin avaaminen ei merkitse. Yksi merkintä per peli päivässä; päivän paras säilyy. Yhteisen haasteen
// (viikon reitti, päivän maa, päivän vuoro) ensitulos tallentuu erikseen haasteen tunnisteella ja säilyy koko haasteen
// voimassaolon. Päivä = Suomen kalenteripäivä (lib/aika.ts helsinginPaiva), joten passi nollautuu Suomen keskiyöllä.
// Pelitunnisteet ovat pelien pysyviä slugeja (lib/pelimuodot.ts). Tavallinen moduuli: kelpaa selaimeen.

import { helsinginPaiva } from "./aika";
import { kasvataPeliputki } from "./peliputki";

export const KARTTAPASSI_PELIT = ["junankuljettaja", "kelikamera", "mika-maa", "rajanaapurit", "osavaltiot", "kuntaliitos", "saaniekka", "kartanlukija", "vaalipiiriketju"] as const;
export type PassiPeli = (typeof KARTTAPASSI_PELIT)[number];

export type PassiTulos = {
  /** Vertailtava luku (suurempi parempi): reittipeleissä pisteet, Mikä maa? -pelissä pisteet 6 → 1, Kelikamerassa pisteet. */
  pisteet: number;
  /** Lyhyt näytettävä tulos: "60 p · 2. yrityksellä", "Ei ratkennut". */
  teksti: string;
};
export type PassiMerkinta = PassiTulos & { /** Päivän viimeisin kierros (uusinnan oma tulos). */ viimeisin: PassiTulos };

type Passi = {
  v: 1;
  /** päivä (YYYY-MM-DD) → peli → merkintä */
  paivat: Record<string, Partial<Record<PassiPeli, PassiMerkinta>>>;
  /** "<peli>:<haasteen tunniste>" → yhteisen haasteen ensitulos */
  yhteiset: Record<string, PassiTulos>;
};

const AVAIN = "tn-karttapassi";
/** Vanhat päivät ja haasteet karsitaan: passi on päivän laskuri, ei historia. */
const SAILYTYS_PV = 21;

const tyhja = (): Passi => ({ v: 1, paivat: {}, yhteiset: {} });

export const passinPaiva = () => helsinginPaiva().iso;

function lue(): Passi {
  try {
    const v = JSON.parse(localStorage.getItem(AVAIN) ?? "null");
    return v && v.v === 1 && typeof v.paivat === "object" && typeof v.yhteiset === "object" ? (v as Passi) : tyhja();
  } catch {
    return tyhja();
  }
}

function karsi(p: Passi, tanaan: string): Passi {
  const raja = new Date(`${tanaan}T12:00:00Z`);
  raja.setUTCDate(raja.getUTCDate() - SAILYTYS_PV);
  const r = raja.toISOString().slice(0, 10);
  for (const d of Object.keys(p.paivat)) if (d < r) delete p.paivat[d];
  /* Haasteen tunniste alkaa päivällä (viikko-2026-12-14, 2026-12-17): vanhat pois samalla rajalla. */
  for (const k of Object.keys(p.yhteiset)) {
    const pvm = k.match(/(\d{4}-\d{2}-\d{2})/)?.[1];
    if (pvm && pvm < r) delete p.yhteiset[k];
  }
  return p;
}

/** Päivän merkinnät (hubi ja passi). */
export function passinMerkinnat(paiva = passinPaiva()): Partial<Record<PassiPeli, PassiMerkinta>> {
  return lue().paivat[paiva] ?? {};
}

/** Hubin pelin merkintä. Osavaltionaapurit on Rajanaapureiden Yhdysvaltain kartta, joten se merkitsee saman pelin. */
export function pelinMerkinta(m: Partial<Record<PassiPeli, PassiMerkinta>>, peli: string): PassiMerkinta | undefined {
  return m[peli as PassiPeli] ?? (peli === "rajanaapurit" ? m.osavaltiot : undefined);
}

/** Yhteisen haasteen ensitulos tai null. */
export function haasteenEnsitulos(peli: PassiPeli, haaste: string): PassiTulos | null {
  return lue().yhteiset[`${peli}:${haaste}`] ?? null;
}

/**
 * Valmis kierros passiin. haaste = yhteisen haasteen tunniste (viikon reitin siemen, päivän maan päivä) tai null
 * vapaassa pelissä. Palauttaa false, jos selain ei salli tallennusta (peli jatkuu silti).
 */
export function merkitseKarttapassiin(peli: PassiPeli, tulos: PassiTulos, haaste: string | null = null): boolean {
  try {
    const paiva = passinPaiva();
    const p = karsi(lue(), paiva);
    const tama = (p.paivat[paiva] ??= {});
    const vanha = tama[peli];
    tama[peli] = !vanha || tulos.pisteet > vanha.pisteet ? { ...tulos, viimeisin: tulos } : { ...vanha, viimeisin: tulos };
    if (haaste) p.yhteiset[`${peli}:${haaste}`] ??= tulos;
    localStorage.setItem(AVAIN, JSON.stringify(p));
    window.dispatchEvent(new Event("tn-karttapassi"));
    kasvataPeliputki("karttapelit", paiva);
    return true;
  } catch {
    return false;
  }
}
