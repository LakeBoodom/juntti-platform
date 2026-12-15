// OHITUSKOKEILU (sääntökirja 1.0 §3, kokeiltavat alkuarvot; kytketään erikseen). Oletuksena POIS.
// Näkyvä kortti = vähintään puolet näkyy sekunnin yhtäjaksoisesti (SuositusNakyma kirjaa). Ohitus kirjataan vasta, kun pelaaja
// jatkaa toiseen peliin nähtyään kortin; vierittämättä jäänyt tai vain suljettu sivu ei riitä. Kolme peräkkäistä ohitusta
// seitsemässä päivässä siirtää kohteen jonon loppuun seitsemäksi päiväksi. Aloitus nollaa ohitukset. Jos tarjolla on vain
// tämä kohde, sen saa näyttää (valinta.ts). Laskurit selaimessa (tn_sk_ohitukset), vanhentuneet siivotaan.
// Päälle: NEXT_PUBLIC_SK_OHITUS=1 (koko sivusto) tai esikatselussa ?sk_ohitus=1 / localStorage tn_sk_ohitus=1.
// Kello annetaan parametrina, jotta vanheneminen voidaan testata simuloidulla kellolla (scripts/suositukset-tarkistus.ts).

export const OHITUKSIA_SIIRTOON = 3;
const PV = 864e5;
export const OHITUSIKKUNA = 7 * PV;
export const SIIRRON_KESTO = 7 * PV;
const AVAIN = "tn_sk_ohitukset";

/** n = peräkkäiset ohitukset ikkunan sisällä, eka = ensimmäisen ohituksen aika, siirto = siirretty jonon loppuun asti. */
export type OhitusRivi = { n: number; eka: number; siirto?: number };
export type OhitusTila = Record<string, OhitusRivi>;

/** Puhdas: ohitus kohteelle. Ikkunan ulkopuolinen vanha sarja alkaa alusta. */
export function lisaaOhitus(t: OhitusTila, kohde: string, nyt: number): OhitusTila {
  const v = t[kohde];
  const sarja = v && nyt - v.eka <= OHITUSIKKUNA ? v : { n: 0, eka: nyt };
  const n = sarja.n + 1;
  const uusi: OhitusRivi = n >= OHITUKSIA_SIIRTOON ? { n: 0, eka: nyt, siirto: nyt + SIIRRON_KESTO } : { n, eka: sarja.eka, siirto: v?.siirto };
  return { ...t, [kohde]: uusi };
}

/** Puhdas: aloitus nollaa ohitukset ja siirron. */
export function nollaa(t: OhitusTila, kohde: string): OhitusTila {
  if (!t[kohde]) return t;
  const { [kohde]: _pois, ...muut } = t;
  return muut;
}

export const onSiirretty = (t: OhitusTila, kohde: string, nyt: number) => (t[kohde]?.siirto ?? 0) > nyt;

/** Puhdas: vanhentuneet pois (ei sarjaa ikkunassa eikä voimassa olevaa siirtoa). */
export function siivoa(t: OhitusTila, nyt: number): OhitusTila {
  const ulos: OhitusTila = {};
  for (const [k, v] of Object.entries(t)) {
    if ((v.siirto ?? 0) > nyt || (v.n > 0 && nyt - v.eka <= OHITUSIKKUNA)) ulos[k] = v;
  }
  return ulos;
}

/* ── Selain ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

export function ohituskokeiluPaalla(): boolean {
  if (process.env.NEXT_PUBLIC_SK_OHITUS === "1") return true;
  try {
    const u = new URLSearchParams(window.location.search).get("sk_ohitus");
    if (u === "1" || u === "0") window.localStorage.setItem("tn_sk_ohitus", u);
    return window.localStorage.getItem("tn_sk_ohitus") === "1";
  } catch {
    return false;
  }
}

export function lueOhitukset(nyt = Date.now()): OhitusTila {
  try {
    const t = JSON.parse(window.localStorage.getItem(AVAIN) ?? "{}") as OhitusTila;
    return siivoa(t && typeof t === "object" ? t : {}, nyt);
  } catch {
    return {};
  }
}

function tallenna(t: OhitusTila) {
  try { window.localStorage.setItem(AVAIN, JSON.stringify(t)); } catch { /* estetty muisti */ }
}

/** Pelaaja jatkoi kohteeseen `valittu`: nähdyt mutta valitsematta jääneet kortit saavat ohituksen, valittu nollautuu. */
export function kirjaaJatko(nahdyt: string[], valittu: string, nyt = Date.now()) {
  let t = lueOhitukset(nyt);
  for (const k of nahdyt) if (k !== valittu) t = lisaaOhitus(t, k, nyt);
  tallenna(nollaa(t, valittu));
}
