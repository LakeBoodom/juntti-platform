// ÄLYPASSI (Älypelit 1.0, Heikki 18.12.2026) — montako päivän Älypelistä (passinKoko, pelit.ts) pelaaja on pelannut loppuun tänään tässä
// selaimessa. Malli: lib/karttapassi.ts. Ei kirjautumista eikä palvelinta; tallennuksen estyessä peli jatkuu.
// - Yksi loppuun pelattu kierros mistä tahansa aiheesta = yksi merkintä pelimuotoa kohti. Uusinta ei kasvata lukua.
// - Sanasokkelossa yksi ratkaistu taso riittää; tasot näytetään erikseen.
// - Merkintä kirjataan päättymispäivälle (Suomen kalenteripäivä), kuten Karttapelien passissa.
// - Tuloksen yhteyteen tallennetaan todellinen aihe ja tieto, oliko kierros päivän haaste vai vapaa peli.
import { helsinginPaiva } from "../aika";
import { pelinPerhe } from "../peliperheet";
import { kasvataPeliputki } from "../peliputki";
import { onAlypeli } from "./pelit";
import type { AlyPeli, SokkeloTaso } from "./tyypit";

export type AlyMerkinta = {
  /** "3/4" */
  tulos: string;
  pisteet: number;
  max: number;
  aihe: string;
  /** true = päivän haaste, false = vapaa peli tai oma aihe. */
  paivan: boolean;
  /** Sanasokkelo: ratkaistut tasot. Kerrostalokyttääjä: ratkaistut päivän tehtävän tasot. */
  tasot?: Partial<Record<SokkeloTaso, true>>;
};

type Passi = { v: 1; paivat: Record<string, Partial<Record<AlyPeli, AlyMerkinta>>> };
const AVAIN = "tn-alypassi";
const SAILYTYS_PV = 21;
export const ALYPASSI_TAPAHTUMA = "tn-alypassi";

const tyhja = (): Passi => ({ v: 1, paivat: {} });
export const alypassinPaiva = () => helsinginPaiva().iso;

function lue(): Passi {
  try {
    const v = JSON.parse(localStorage.getItem(AVAIN) ?? "null");
    return v && v.v === 1 && typeof v.paivat === "object" ? (v as Passi) : tyhja();
  } catch {
    return tyhja();
  }
}

export function alypassinMerkinnat(paiva = alypassinPaiva()): Partial<Record<AlyPeli, AlyMerkinta>> {
  return lue().paivat[paiva] ?? {};
}

/** Älypassin luku: vain Älypelit-perheen merkinnät (Tietopelien tietopulmat tallentuvat samaan muistiin). */
export const passinMaara = (paiva?: string) => (Object.keys(alypassinMerkinnat(paiva)) as AlyPeli[]).filter(onAlypeli).length;

/** Kirjaa loppuun pelatun kierroksen. Päivän paras tulos säilyy; Sanasokkelon tasot kertyvät. Palauttaa false, jos
 *  selain ei salli tallennusta (peli jatkuu silti). */
export function merkitseAlypassiin(peli: AlyPeli, m: AlyMerkinta): boolean {
  try {
    const paiva = alypassinPaiva();
    const p = lue();
    const raja = new Date(`${paiva}T12:00:00Z`);
    raja.setUTCDate(raja.getUTCDate() - SAILYTYS_PV);
    const r = raja.toISOString().slice(0, 10);
    for (const d of Object.keys(p.paivat)) if (d < r) delete p.paivat[d];
    const tama = (p.paivat[paiva] ??= {});
    const vanha = tama[peli];
    const tasot = { ...(vanha?.tasot ?? {}), ...(m.tasot ?? {}) };
    const parempi = !vanha || m.pisteet / m.max > vanha.pisteet / vanha.max;
    tama[peli] = {
      ...(parempi ? m : vanha!), ...(peli === "sanasokkelo" || peli === "kerrostalokyttaaja" ? { tasot } : {}),
      /* Etusivun banneri kysyy, onko päivän kortteli ratkaistu: sitä ennen arvottu kortteli ei saa peittää tietoa. */
      ...(peli === "kerrostalokyttaaja" ? { paivan: m.paivan || !!vanha?.paivan } : {}),
    };
    localStorage.setItem(AVAIN, JSON.stringify(p));
    const perhe = pelinPerhe(peli);
    if (perhe) kasvataPeliputki(perhe.avain, paiva);
    window.dispatchEvent(new Event(ALYPASSI_TAPAHTUMA));
    return true;
  } catch {
    return false;
  }
}

/** Onko tämä päivän haaste jo pelattu tänään (uusinta)? */
export function onPelattuTanaan(peli: AlyPeli): boolean {
  return !!alypassinMerkinnat()[peli];
}
