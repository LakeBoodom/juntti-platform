// REITTIPELIEN KUVAT (CD-handoff "Rajanaapurit: Yhdysvallat" 1.11.2026): jakokortti 7b ja korttikuvat 7a/7d
// piirretään pelin omasta aineistosta mallilla 6c (app/og/reitti). Tämä moduuli kokoaa kolme reittipeliä
// yhteen: reitti siemenestä (viikon reitti tai arvonta) ja kuvan kartta. Vain palvelimelle.

import * as RN from "@/lib/rajanaapurit/reitti";
import * as KL from "@/lib/kuntaliitos/reitti";
import * as USA from "@/lib/rajanaapurit/osavaltiot";
import { RN_SIVU, RN_USA_SIVU } from "@/lib/rajanaapurit";
import { KL_SIVU } from "@/lib/kuntaliitos";
import { VIIKON_REITIT, kiinteaReitti, viikkoSiemenesta } from "@/lib/reittipeli/viikonReitit";
import { onReittihaaste, reittiHaaste, reittiHaasteesta } from "@/lib/reittipeli/haaste";
import { reittiLinkkikortti } from "@/lib/karttapelijako";
import { uusiReittiSiemen } from "@/lib/kuntaliitos";

type Kuvakartta = ReturnType<typeof RN.kuvakartta>;
export type ReittipeliAvain = keyof typeof VIIKON_REITIT;

export const REITTIPELIT: Record<ReittipeliAvain, {
  /** Jakokortin yläotsikko ja otsikko ("RAJANAAPURIT" / "YHDYSVALLAT"). */
  laji: string; kartta: string; sivu: string; tunnus: "lippu" | "kilpi";
  /** Ryhmäparametri (?maanosa=, ?maakunta=) ja sen nimi. */
  param: string | null; ryhma: (tunnus: string | null) => string | null;
  arvo: (siemen: string, ryhma: string | null) => { ratkaisu: Array<{ k: string }> } | null;
  alueista: (ids: string[], siemen: string) => { ratkaisu: Array<{ k: string }> } | null;
  /** Karttapelit 2.4: uusi reitti (alueen sisällä, jos mahdollista) ja haastelinkin järjestys. */
  uusi: (siemen: string, ryhma: string | null) => string[] | null;
  jarjesta: (alku: string, loppu: string, valit: string[]) => string[] | null;
  kuvakartta: (ids: string[], ryhma: string | null, o: { suhde: number; minLeveys?: number }) => Kuvakartta;
  /** Kuvan kartan vähimmäisleveys (aineiston yksiköissä): 7b "vähintään 40 % manner-USA:n leveydestä". */
  minLeveys?: number;
}> = {
  rajanaapurit: {
    laji: "Rajanaapurit", kartta: "Maailma", sivu: RN_SIVU, tunnus: "lippu",
    param: "maanosa", ryhma: (t) => RN.maanosaTunnuksella(t)?.nimi ?? null,
    arvo: RN.arvoReitti, alueista: RN.reittiAlueista, kuvakartta: RN.kuvakartta, uusi: RN.uusiReitti, jarjesta: RN.jarjestaReitti,
  },
  osavaltiot: {
    laji: "Rajanaapurit", kartta: "Yhdysvallat", sivu: RN_USA_SIVU, tunnus: "lippu",
    param: "alue", ryhma: (t) => USA.usaAlueTunnuksella(t)?.nimi ?? null,
    arvo: USA.arvoUsaReitti, alueista: USA.usaReittiAlueista, kuvakartta: USA.usaKuvakartta, minLeveys: 1900,
    uusi: USA.uusiUsaReitti, jarjesta: USA.jarjestaUsaReitti,
  },
  kuntaliitos: {
    laji: "Kuntaliitos", kartta: "Suomi", sivu: KL_SIVU, tunnus: "kilpi",
    param: "maakunta", ryhma: (t) => KL.maakuntaTunnuksella(t)?.nimi ?? null,
    arvo: KL.arvoReitti, alueista: KL.reittiAlueista, kuvakartta: KL.kuvakartta, uusi: KL.uusiReitti, jarjesta: KL.jarjestaReitti,
  },
};

export const onReittipeli = (p: string): p is ReittipeliAvain => p in REITTIPELIT;

/** Haastelinkin (?reitti=h1…) alueet oikeassa järjestyksessä, tai null. */
export function haasteenAlueet(peli: ReittipeliAvain, tunniste: string): string[] | null {
  const h = reittiHaasteesta(tunniste);
  return h ? REITTIPELIT[peli].jarjesta(h.alku, h.loppu, h.valit) : null;
}

/** Uusi arvottu reitti haastelinkiksi (?reitti=uusi → palvelin ohjaa tähän). ryhmaTunnus = ?maakunta=/?maanosa=/?alue=. */
export function uusiReittihaaste(peli: ReittipeliAvain, ryhmaTunnus: string | null): string | null {
  const g = REITTIPELIT[peli];
  for (let i = 0; i < 3; i++) {
    const ids = g.uusi(uusiReittiSiemen(), g.ryhma(ryhmaTunnus));
    const t = ids ? reittiHaaste(ids) : null;
    if (t && haasteenAlueet(peli, t)?.join() === ids!.join()) return t;
  }
  return null;
}

/** Reitti siemenestä kuten pelisivulla: viikko-YYYY-MM-DD = viikon reitti, kaupunki-<slug> = kaupunkisivun reitti
    (molemmat otsikkoineen), muuten arvonta. */
export function reittiSiemenesta(peli: ReittipeliAvain, siemen: string, ryhmaTunnus: string | null) {
  const g = REITTIPELIT[peli];
  if (onReittihaaste(siemen)) {
    const ids = haasteenAlueet(peli, siemen);
    return ids ? { ids, otsikko: null, ryhma: g.ryhma(ryhmaTunnus) } : null;
  }
  const v = kiinteaReitti(peli, siemen);
  const ryhma = v || viikkoSiemenesta(siemen) ? null : g.ryhma(ryhmaTunnus);
  const r = (v && g.alueista(v.reitti, siemen)) || g.arvo(siemen, ryhma);
  return r ? { ids: r.ratkaisu.map((k) => k.k), otsikko: v?.otsikko ?? null, ryhma } : null;
}

/** Jaetun reitin siemen ja ryhmä osoitteesta (?reitti=, ?maanosa=/?maakunta=), tai null. */
function jaettuReitti(peli: ReittipeliAvain, sp: Record<string, string | string[] | undefined>) {
  const siemen = typeof sp.reitti === "string" && /^[a-z0-9-]{3,40}$/.test(sp.reitti) ? sp.reitti : null;
  if (!siemen) return null;
  const param = REITTIPELIT[peli].param;
  const ryhma = param && typeof sp[param] === "string" ? (sp[param] as string) : null;
  return { siemen, param, ryhma };
}

/** Pelisivun og:image (Jakotekstit v4 §4, vaihe 2): jaetulla reitillä (?reitti=) reitin jakokortti ilman tulosta,
 *  muuten sivun oma kuva. Tulos on viestissä, ei kortissa. */
export function reittiJakokuva(peli: ReittipeliAvain, sp: Record<string, string | string[] | undefined>, oletus: string): string {
  const j = jaettuReitti(peli, sp);
  if (!j) return oletus;
  const q = new URLSearchParams();
  if (j.param && j.ryhma) q.set(j.param, j.ryhma);
  q.set("reitti", j.siemen);
  return `/og/reitti/${peli}?${q}`;
}

/** Jaetun reitin linkin esikatselu (Karttapelit 2.4 §7): og:title haasteena "Belgiasta Turkkiin – Rajanaapurit" ja
 *  og:description mekaniikkana (lib/karttapelijako.ts). Ei tulosta, vaikka linkissä olisi ?tulos=. */
export function reittiLinkki(peli: ReittipeliAvain, sp: Record<string, string | string[] | undefined>): { title: string; description: string } | null {
  const j = jaettuReitti(peli, sp);
  const r = j ? reittiSiemenesta(peli, j.siemen, j.ryhma) : null;
  if (!r) return null;
  const pisteet = REITTIPELIT[peli].kuvakartta(r.ids, r.ryhma, { suhde: 1 }).pisteet;
  const a = pisteet[0]?.n, b = pisteet[pisteet.length - 1]?.n;
  if (!a || !b) return null;
  const k = reittiLinkkikortti(peli, { alku: a, loppu: b, otsikko: r.otsikko });
  return { title: k.otsikko, description: k.kuvaus };
}

/* Koukku (Jakotekstit v4 §4, vaihe 4: "rajanaapureissa ja kuntaliitoksessa lähtö ja maali"). Viikon reitillä on
   käsin taivutettu otsikko ("Portugalista Viroon"), joten koukku voi nimetä päätepisteet; arvotulla reitillä nimet
   ovat vain perusmuodossa (kortin otsikko "Portugali → Viro"), joten koukku viittaa niihin taivuttamatta. */
const KAUTTA: Record<ReittipeliAvain, { kautta: string; valissa: string }> = {
  rajanaapurit: { kautta: "naapurimaiden kautta", valissa: "Mitkä maat ovat välissä?" },
  osavaltiot: { kautta: "naapuriosavaltioiden kautta", valissa: "Mitkä osavaltiot ovat välissä?" },
  kuntaliitos: { kautta: "naapurikuntien kautta", valissa: "Mitkä kunnat ovat välissä?" },
};

/** Jaetun reitin koukku, tai null ilman jaettua reittiä. */
/** Reitin koukku (sama kortissa ja og:descriptionissa). */
export const reitinKoukku = (peli: ReittipeliAvain, r: { otsikko: string | null }) =>
  r.otsikko ? `Pääsetkö ${r.otsikko} ${KAUTTA[peli].kautta}?` : KAUTTA[peli].valissa;
