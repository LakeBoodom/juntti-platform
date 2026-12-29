// KUMPI? · KOLME ELÄMÄÄ — sivujen palvelinapurit: pelin arvonta siemenestä, kokoelman nosto ja Päivän Kumpi?.
import { AIHEET, aiheSlugilla, aiheTeemalle, type Aihe } from "./aiheet";
import { haeKumpiData } from "@/lib/kumpi/data";
import { PELIN_PAREJA, aiheenVisat, teePeli } from "./generate";
import { peliPari } from "./laatat";
import { laajastiTunnettu, tunnettuNimi } from "@/lib/kumpi/tunnetut";
import type { KumpiKysymys, PeliPari } from "./tyypit";

const SIEMEN = /^[a-z0-9-]{3,48}$/;

/** ?sarja=<siemen> antaa saman pelin (jaettu linkki, kokoelman kortti), muuten arvotaan uusi. */
export function sarjaSiemen(aihe: Aihe, pyydetty: unknown): string {
  if (typeof pyydetty === "string" && SIEMEN.test(pyydetty)) return pyydetty;
  return `${aihe.slug}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Pelin 15 paria (5 helppoa, 5 keskitasoa, 5 vaikeaa) tai null, jos aiheesta ei synny täyttä peliä. */
export async function arvoPeli(aihe: Aihe, siemen: string): Promise<KumpiKysymys[] | null> {
  const data = await haeKumpiData();
  if (!data) return null;
  const visa = siemen.match(VISA_SIEMEN)?.[1];
  const alkuVisa = visa ? aiheenVisat(data, aihe).find((v) => v.id.startsWith(visa)) : undefined;
  const parit = teePeli(data, aihe, siemen, alkuVisa);
  return parit.length === PELIN_PAREJA ? parit : null;
}

/** Seuran omassa pelissä molemmilla on kyseisen seuran paita (Heikki 27.12.2026). */
export const aiheenSeura = (aihe: Aihe) => (aihe.osat.length === 1 && aihe.osat[0].pooli.tapa === "seura" ? aihe.osat[0].pooli.seura : undefined);

/** Sama peli korttien kuvineen pelinäkymää varten. */
export async function pelinParit(aihe: Aihe, siemen: string): Promise<PeliPari[] | null> {
  const parit = await arvoPeli(aihe, siemen);
  return parit && Promise.all(parit.map((q) => peliPari(q, aiheenSeura(aihe))));
}

/* ─── Kokoelman kortti (Heikki 8.12.2026) ─────────────────────────────────────────────────────────────────────────
   Kortissa näkyy päivän pelin ensimmäinen pari; vaihtoehdon napautus avaa pelin (?sarja=<siemen>&valinta=1|2)
   vastaus valmiina. Siemen "nosto-<aihe>-<päivä>" → sama peli kaikille koko päivän. */
export const NOSTO_ETULIITE = "nosto-";
/** Kortin visakysymys: "nosto-<aihe>-visa-<kysymyksen id:n alku>" → peli alkaa siitä. */
export const visaSiemen = (aihe: string, id: string) => `${NOSTO_ETULIITE}${aihe}-visa-${id.slice(0, 8)}`;
const VISA_SIEMEN = /^nosto-[a-z0-9-]+-visa-([0-9a-f]{8})$/;
export const nostoSiemen = (aihe: string, iso: string) => `${NOSTO_ETULIITE}${aihe}-${iso}`;

/** Houkutin ei saa olla itsestään selvä (Heikki 8.12.2026: "Lordi vai Käärijä"): sijoituskysymyksessä kumpikaan ei ole
 *  ollut kolmen parhaan joukossa (voittaja tai mitalisija ratkaisee kysymyksen heti). */
const NOSTO_PARHAAT = 3;
function selvaVoittaja(q: KumpiKysymys): boolean {
  if (q.attr !== "esc_final_place") return false;
  return q.vaihtoehdot.some((v) => Number(v.arvo.match(/\d+/)?.[0] ?? 99) <= NOSTO_PARHAAT);
}

/** Molemmat nimet ovat laajasti tunnettuja (Heikki 25.12.2026). */
async function tunnettuPari(): Promise<(q: KumpiKysymys) => boolean> {
  const kohteet = new Map((await haeKumpiData())?.entities.map((e) => [e.id, e]));
  return (q) => {
    const pari = q.pari.split("|").slice(1).flatMap((id) => kohteet.get(id) ?? []);
    return pari.length === 2 ? pari.every(laajastiTunnettu) : q.vaihtoehdot.every((v) => tunnettuNimi(v.nimi));
  };
}

/** `sopii` = kortin oma ehto (esim. Luonto: vain kysymykset, joihin useimmilla on arvaus). Jos mikään ei täytä kaikkia
 *  ehtoja, käytetään eniten ehtoja täyttävää. */
export async function nostoKysymys(aihe: Aihe, iso: string, sopii: (q: KumpiKysymys) => boolean = () => true): Promise<{ siemen: string; q: KumpiKysymys } | null> {
  const tunnettu = await tunnettuPari();
  let vara: { siemen: string; q: KumpiKysymys; pisteet: number } | null = null;
  for (let n = 0; n < 80; n++) {
    const siemen = nostoSiemen(aihe.slug, n ? `${iso}-${n}` : iso);
    const q = (await arvoPeli(aihe, siemen))?.[0];
    if (!q) continue;
    const ehdot = [sopii(q), tunnettu(q), !selvaVoittaja(q)];
    if (ehdot.every(Boolean)) return { siemen, q };
    const pisteet = Number(ehdot[0]) * 4 + Number(ehdot[1]) * 2 + Number(ehdot[2]);
    if (!vara || pisteet > vara.pisteet) vara = { siemen, q, pisteet };
  }
  return vara;
}

/** Kortin tai visasivun teematunnisteesta aihe ja päivän ensimmäinen pari. Aihetta suppeampi tunniste (f1, liiga-seurat,
 *  tunnetut-suomalaiset) rajaa ensimmäisen parin omaan osaansa, jotta F1-visan kortissa on F1-pari. */
export async function teemanNosto(slug: string, iso: string, sopii: (q: KumpiKysymys) => boolean = () => true): Promise<{ aihe: Aihe; siemen: string; q: KumpiKysymys } | null> {
  const aihe = aiheTeemalle(slug);
  if (!aihe) return null;
  const osa = aihe.osat.length > 1 && aihe.osat.some((o) => o.slug === slug);
  const n = await nostoKysymys(aihe, iso, (q) => (!osa || q.teema === slug) && sopii(q));
  return n && { aihe, ...n };
}

/* ─── Päivän Kumpi? ────────────────────────────────────────────────── */

/** Päivän Kumpi? pelataan Yleisvisan aiheista. */
export const PAIVAN_AIHE = aiheSlugilla("yleisvisa") ?? AIHEET[0];

/** Sama 15 parin peli kaikille koko Helsingin kalenteripäivän (siemen = päivämäärä). */
export const paivanSiemen = (iso: string) => `paivan-${iso}`;

export const arvoPaivan = (iso: string): Promise<KumpiKysymys[] | null> => arvoPeli(PAIVAN_AIHE, paivanSiemen(iso));
