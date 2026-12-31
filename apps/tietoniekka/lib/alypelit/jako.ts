// ÄLYPELIT — siemenellä toistettava arvonta ja järjestyspelien tehtävien rakentaminen (puhdas moduuli, ei kantaa).
// Järjestä: kuusi kohdetta, kaikilla eri näytettävä arvo, ettei tasatilannetta ratkaista piilotetulla päivämäärällä. Etsi virhe: kolme viiden kohteen riviä, joissa täsmälleen yhden kohteen
// poistaminen jättää muut oikeaan järjestykseen (kaikki viisi poistoa testataan, vierekkäisten vaihto hylätään).
import type { RiviKohde } from "./tyypit";

/** FNV-1a → 32-bittinen siemen merkkijonosta. */
export function tiiviste(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 */
export function arpoja(siemen: number | string): () => number {
  let a = typeof siemen === "string" ? tiiviste(siemen) : siemen >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sekoitettu<T>(a: readonly T[], r: () => number): T[] {
  const o = a.slice();
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  return o;
}

const jarjestetty = (a: RiviKohde[]) => a.slice().sort((x, y) => x.arvo - y.arvo);
const nousevat = (a: RiviKohde[]) => a.every((k, i) => i === 0 || a[i - 1].arvo < k.arvo);

/** Arvojen vähimmäisero: suhteellinen (0.05 = 5 %) tai absoluuttinen (vuosina tai kappaleina). */
type Vali = { tapa: "suhteellinen" | "absoluuttinen"; min: number };
/** Poimii n kohdetta, joiden näytettävät arvot (teksti) ja lajitteluarvot ovat kaikki eri. Ahne poiminta voi jäädä vajaaksi, kun
 *  eri arvoja on vähän ja `vali` on suuri, siksi muutama yritys. */
function poimiEri(kohteet: RiviKohde[], n: number, r: () => number, vali?: Vali): RiviKohde[] | null {
  for (let yritys = 0; yritys < (vali ? 24 : 1); yritys++) {
    const v = poimiKerran(kohteet, n, r, vali);
    if (v) return v;
  }
  return null;
}
function poimiKerran(kohteet: RiviKohde[], n: number, r: () => number, vali?: Vali): RiviKohde[] | null {
  const out: RiviKohde[] = [];
  const tekstit = new Set<string>();
  const arvot = new Set<number>();
  const liianLahella = (a: number) => !!vali && out.some((k) => Math.abs(k.arvo - a) < vali.min * (vali.tapa === "suhteellinen" ? Math.max(Math.abs(k.arvo), Math.abs(a)) : 1));
  for (const k of sekoitettu(kohteet, r)) {
    if (tekstit.has(k.teksti) || arvot.has(k.arvo) || liianLahella(k.arvo)) continue;
    out.push(k);
    tekstit.add(k.teksti);
    arvot.add(k.arvo);
    if (out.length === n) return out;
  }
  return null;
}

/* ───────── Järjestä ───────── */
export const RIVI_KOHTEITA = 6;

/** Kuusi kohdetta esitysjärjestyksessä: kaksi ensimmäistä ovat aloitusrivi, loput neljä lisätään yksi kerrallaan. */
export function rakennaRivi(kohteet: RiviKohde[], siemen: string, vali?: Vali): RiviKohde[] | null {
  const r = arpoja(siemen);
  /* Aloituspari ei saa olla koko joukon ääripäät, jotta jokainen kolmesta paikasta voi olla oikea. */
  for (let yritys = 0; yritys < 40; yritys++) {
    const v = poimiEri(kohteet, RIVI_KOHTEITA, r, vali);
    if (!v) return null;
    const s = jarjestetty(v);
    const pari = [v[0], v[1]];
    if (pari.includes(s[0]) && pari.includes(s[5])) continue;
    return v;
  }
  return poimiEri(kohteet, RIVI_KOHTEITA, r, vali);
}

/* ───────── Etsi virhe ───────── */
export const VIRHE_KOHTEITA = 5;
export const VIRHE_TEHTAVIA = 3;

/** Kohteet, joiden poistaminen jättää muut oikeaan järjestykseen. */
export function korjaavatPoistot(rivi: RiviKohde[]): number[] {
  return rivi.flatMap((_, i) => (nousevat(rivi.filter((__, j) => j !== i)) ? [i] : []));
}

/** Yksi tehtävä: viisi kohdetta, yksi siirretty väärään kohtaan. Palauttaa esitysjärjestyksen tai null. */
function virheRivi(v: RiviKohde[], r: () => number): RiviKohde[] | null {
  const s = jarjestetty(v);
  for (const [from, to] of sekoitettu(
    s.flatMap((_, i) => s.map((__, j) => [i, j] as const)).filter(([i, j]) => Math.abs(i - j) >= 2),
    r,
  )) {
    const a = s.slice();
    const [k] = a.splice(from, 1);
    a.splice(to, 0, k);
    const p = korjaavatPoistot(a);
    if (p.length === 1 && a[p[0]] === k) return a;
  }
  return null;
}

/** Kolme tehtävää. Toinen ja kolmas eivät käytä samaa viisikkoa eikä samaa siirrettyä kohdetta kuin aiemmat. */
export function rakennaVirheet(kohteet: RiviKohde[], siemen: string): RiviKohde[][] | null {
  const r = arpoja(siemen);
  const out: RiviKohde[][] = [];
  const virheet = new Set<string>();
  const joukot = new Set<string>();
  for (let yritys = 0; out.length < VIRHE_TEHTAVIA && yritys < 200; yritys++) {
    const v = poimiEri(kohteet, VIRHE_KOHTEITA, r);
    if (!v) return null;
    const avain = v.map((k) => k.id).sort().join();
    if (joukot.has(avain)) continue;
    const rivi = virheRivi(v, r);
    if (!rivi) continue;
    const virhe = virheenKohde(rivi);
    if (virheet.has(virhe.id)) continue;
    joukot.add(avain);
    virheet.add(virhe.id);
    out.push(rivi);
  }
  return out.length === VIRHE_TEHTAVIA ? out : null;
}

export const virheenKohde = (rivi: RiviKohde[]) => rivi[korjaavatPoistot(rivi)[0]];

/** Onko annettu rivi kelvollinen Etsi virhe -tehtävä (jaetun linkin tarkistus). */
export const kelvollinenVirheRivi = (rivi: RiviKohde[]) =>
  rivi.length === VIRHE_KOHTEITA && new Set(rivi.map((k) => k.arvo)).size === VIRHE_KOHTEITA && korjaavatPoistot(rivi).length === 1;

/* ───────── Tunnisteet (jaettu haaste ei muutu, vaikka pakka päivittyy) ───────── */
export const lyhytId = (id: string) => id.replace(/-/g, "").slice(0, 8);
