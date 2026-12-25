// KUMPI? 2.0 — sivujen palvelinapurit: kierroksen arvonta siemenestä, hubin teemarivit ja teemojen kelpoisuus.
import { kaudella } from "@/lib/kausi";
import { haeKumpiData } from "./data";
import { NOSTO_KAAVA, kierroksenKaava, teeKierros, teeVanhaKierros, teemanVisat, teePutki } from "./generate";
import { tarkistaTeema } from "./laatu";
import { KUVAUKSET, PERUSTEEMAT, SEURAT, TEEMAT, mikaTahansaTeema, seuraTeema, teemaNakyvissa, type Teema } from "./teemat";
import { laajastiTunnettu, tunnettuNimi } from "./tunnetut";
import type { KumpiKysymys } from "./tyypit";

/** Hubiin otetaan teema vain, jos siitä syntyy vähintään näin monta kelvollista kysymystä (A3). */
export const HUBIN_MINIMI = 30;
const SIEMEN = /^[a-z0-9-]{3,48}$/;

export function sarjaSiemen(teema: Teema, pyydetty: unknown): { siemen: string; pyydetty: boolean } {
  if (typeof pyydetty === "string" && SIEMEN.test(pyydetty)) return { siemen: pyydetty, pyydetty: true };
  const satunnainen = Math.random().toString(36).slice(2, 8);
  return { siemen: `${teema.slug}-${satunnainen}`, pyydetty: false };
}

/** `kierros` = pelitapa kierros (Heikki 15.12.2026): sekoitussääntö, vaikeuskäyrä ja parisäännöt. Päivän Kumpi? arpoo
 *  ilman niitä, jotta päivän kysymykset pysyvät samoina kuin ennen. `vanha` = haastelinkki ilman kierrosversiota (&v=2):
 *  arvotaan kuten ennen monipuolistusta, jotta kaveri saa saman kierroksen kuin lähettäjä (teeVanhaKierros). */
export async function arvoKierros(teema: Teema, siemen: string, kierros = true, vanha = false): Promise<KumpiKysymys[] | null> {
  const data = await haeKumpiData();
  if (!data) return null;
  const visa = siemen.match(VISA_SIEMEN)?.[1];
  const alkuVisa = visa ? teemanVisat(data, teema).find((v) => v.id.startsWith(visa)) : undefined;
  const nosto = siemen.startsWith(NOSTO_ETULIITE);
  if (vanha) {
    const v = teeVanhaKierros(data, teema, siemen, nosto ? NOSTO_KAAVA : undefined, alkuVisa);
    return v.length >= 10 ? v : null;
  }
  const kaava = kierros ? kierroksenKaava(siemen, nosto) : nosto ? NOSTO_KAAVA : undefined;
  const k = teeKierros(data, teema, siemen, kaava, alkuVisa, kierros);
  return k.length >= 10 ? k : null;
}

/* ─── Kokoelman banneri (Heikki 8.12.2026) ─────────────────────────────────────────────────────────────────────────
   Hubissa näkyy päivän kierroksen ensimmäinen kysymys; vaihtoehdon napautus avaa kierroksen (?sarja=<siemen>&valinta=1|2)
   vastaus valmiina. Siemen "nosto-<teema>-<päivä>" → sama kierros kaikille koko päivän, ensimmäinen kysymys keskivaikea. */
export const NOSTO_ETULIITE = "nosto-";
/** Kortin visakysymys: "nosto-<teema>-visa-<kysymyksen id:n alku>" → kierros alkaa siitä. */
export const visaSiemen = (teema: string, id: string) => `${NOSTO_ETULIITE}${teema}-visa-${id.slice(0, 8)}`;
const VISA_SIEMEN = /^nosto-[a-z0-9-]+-visa-([0-9a-f]{8})$/;
export const nostoSiemen = (teema: string, iso: string) => `${NOSTO_ETULIITE}${teema}-${iso}`;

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
export async function nostoKysymys(teema: Teema, iso: string, sopii: (q: KumpiKysymys) => boolean = () => true): Promise<{ siemen: string; q: KumpiKysymys } | null> {
  const tunnettu = await tunnettuPari();
  let vara: { siemen: string; q: KumpiKysymys; pisteet: number } | null = null;
  for (let n = 0; n < 80; n++) {
    const siemen = nostoSiemen(teema.slug, n ? `${iso}-${n}` : iso);
    const q = (await arvoKierros(teema, siemen))?.[0];
    if (!q) continue;
    const ehdot = [sopii(q), tunnettu(q), !selvaVoittaja(q)];
    if (ehdot.every(Boolean)) return { siemen, q };
    const pisteet = Number(ehdot[0]) * 4 + Number(ehdot[1]) * 2 + Number(ehdot[2]);
    if (!vara || pisteet > vara.pisteet) vara = { siemen, q, pisteet };
  }
  return vara;
}

/* ─── Päivän Kumpi? ja Putki (vaihe 2, Heikki 17.–22.11.2026) ─────────── */

/** Päivän Kumpi? ja Putki pelataan Yleistiedosta (kaikki aiheet, jääkiekkoa enintään 2/10). */
export const PELITAPOJEN_TEEMA = "yleistieto";

/** Päivän Kumpi?: sama kymmenen kysymyksen kierros kaikille koko Helsingin kalenteripäivän (siemen = päivämäärä). */
export const paivanSiemen = (iso: string) => `paivan-${iso}`;

export async function arvoPaivan(iso: string): Promise<KumpiKysymys[] | null> {
  const t = mikaTahansaTeema(PELITAPOJEN_TEEMA);
  return t ? arvoKierros(t, paivanSiemen(iso), false) : null;
}

/** Putken erä: sivu antaa ensimmäiset 40, loput haetaan rajapinnasta (/api/kumpi/putki) samalla siemenellä. */
export const PUTKI_ERA = 40;
export const PUTKI_MAX = 400;
const PUTKI_SIEMEN = /^putki-[a-z0-9]{4,12}$/;

export const uusiPutkiSiemen = () => `putki-${Math.random().toString(36).slice(2, 10)}`;
export const kelpaaPutkiSiemen = (s: unknown): s is string => typeof s === "string" && PUTKI_SIEMEN.test(s);

export async function arvoPutki(siemen: string, alku: number, maara: number): Promise<KumpiKysymys[] | null> {
  const data = await haeKumpiData();
  const t = mikaTahansaTeema(PELITAPOJEN_TEEMA);
  if (!data || !t) return null;
  const loppu = Math.min(PUTKI_MAX, alku + maara);
  return teePutki(data, t, siemen, loppu).slice(alku, loppu);
}

/** Kysymyksen teeman nimi pelipalkkiin (Putki: perusteeman nimi, esim. "Luonto"). */
export function teemojenNimet(): Record<string, string> {
  return Object.fromEntries([...PERUSTEEMAT, ...TEEMAT].map((t) => [t.slug, t.nimi]));
}

export type HubTeema = { teema: Teema; rivi: string };

let hubMuisti: { aika: number; arvo: Promise<{ teemat: HubTeema[]; seurat: Array<{ slug: string; nimi: string }> } | null> } | null = null;

/** Hubin rivit tänään: kausiteemat (Joulu) vain kauden aikana. Suodatus tuntimuistin ulkopuolella. */
export async function hubinTeemat() {
  const hub = await kelvotTeemat();
  return hub ? { ...hub, teemat: hub.teemat.filter((t) => kaudella(t.teema.kausi)) } : null;
}

/** Teemat ja seurat, joista syntyy ≥ 30 kysymystä. Tarkistus generoi 30 kysymystä per teema (muistetaan tunti). */
function kelvotTeemat() {
  if (hubMuisti && Date.now() - hubMuisti.aika < 3600_000) return hubMuisti.arvo;
  const arvo = (async () => {
    const data = await haeKumpiData();
    if (!data) return null;
    const kelpaa = (t: Teema) => tarkistaTeema(data, t, HUBIN_MINIMI, "hubi").raportti.kysymyksia >= HUBIN_MINIMI;
    return {
      teemat: TEEMAT.filter((t) => teemaNakyvissa(t) && kelpaa(t)).map((t) => ({ teema: t, rivi: KUVAUKSET[t.slug] ?? "" })),
      seurat: SEURAT.filter((s) => kelpaa(seuraTeema(s.slug)!)),
    };
  })();
  hubMuisti = { aika: Date.now(), arvo };
  return arvo;
}
