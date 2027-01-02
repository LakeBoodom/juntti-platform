"use client";
// SIIRTYMÄTIETO JA SUOSITUSTEN MITTAUS 1.2 (Heikki 15.12.2026; toimeksianto "Vastaa suoraan tulossivulta" ja "Mittaus").
//
// Kertakäyttöinen siirtymä (sessionStorage tn_sk_siirto, yksi kerrallaan): kun pelaaja napauttaa suositusta tai vastaa
// pääkortin kysymykseen, tallennetaan kohde (polku), lähdepaikka, valintasääntö, näkymäversio ja tulosnäkymän tunniste —
// pääkortissa lisäksi visan, kysymyksen ja vastauksen pysyvät tunnisteet. Uusi peli lukee ja poistaa tiedon heti
// (kulutaSiirto): päivitys, paluu tai tuplanapautus ei kirjaa vastausta tai aloitusta uudelleen. Tieto kelpaa 10 minuuttia,
// vain samalle polulle ja vastauksen kanssa vain, kun osoitteen ?sk= vastaa tunnistetta. Muuten visa avautuu tavallisesti.
// Pelihistoriaa ei lähetetä minnekään. Mittausvirhe ei koskaan estä jatkamista (kaikki try/catchissa).
import type { Ryhma12 } from "./tyypit";

const AVAIN = "tn_sk_siirto";
export const SIIRRON_IKA_MS = 10 * 60 * 1000;

export type SkMittaus12 = {
  nakymaId: string;
  pilotti: Ryhma12;
  /** Lähdevisan kotikokoelma (visanKoti), mittaus kokoelmittain (Heikki 16.12.2026). */
  kokoelma: string;
  versio: string;
  /** Lähdevisan slug. */
  lahde: string;
  paikka: number;
  /** Valintasääntö (ehdokkaan porras + valinnan syy), enintään 60 merkkiä. */
  saanto: string;
  tyyppi: "visa" | "peli";
  monikysymys: boolean;
  uusinta: boolean;
  /** Kattavuus (Heikki 16.12.2026): voiko kohteen aloituksen ja toisen vastauksen mitata. Nyt vain tietovisapelaaja
   *  (/visa/…) kirjaa ne; muut pelimuodot ja henkilösivut raportoidaan omana ryhmänään. */
  mitattava?: boolean;
  /** Kohteen polun ensimmäinen osa (visa, kumpi, jarjesta, henkilo, kuvavisa, peli …), ≤ 20 merkkiä. */
  kohdePolku?: string;
};

export type Siirto = {
  id: string;
  /** Kohteen polku (location.pathname), jolla tieto kelpaa. */
  kohde: string;
  luotu: number;
  mittaus: SkMittaus12;
  /** Pääkortin vastaus: visan, kysymyksen ja vastauksen pysyvät tunnisteet (vastaus = vaihtoehdon teksti). */
  vastaus?: { quizId: string; kysymysId: string; teksti: string };
};

export const uusiTunnus = (): string => {
  try { return crypto.randomUUID(); } catch { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`; }
};

/** Polku linkistä ("/visa/x?aloita=1" → "/visa/x"). */
export function polkuHrefista(href: string): string {
  try { return new URL(href, "https://tietoniekka.fi").pathname; } catch { return href.split(/[?#]/)[0]; }
}

/** Tallentaa siirtymän; null = muisti estetty (visa avataan tavallisesti ilman oletettua vastausta). */
export function luoSiirto(s: Omit<Siirto, "id" | "luotu">, nyt = Date.now()): string | null {
  const id = uusiTunnus();
  try {
    window.sessionStorage.setItem(AVAIN, JSON.stringify({ ...s, id, luotu: nyt } satisfies Siirto));
    return id;
  } catch {
    return null;
  }
}

/** Puhdas tarkistus (testattava): kelpaako tallennettu siirtymä tälle sivulle. */
export function tarkistaSiirto(s: Siirto | null, p: { polku: string; urlTunnus: string | null; quizId: string | null; kysymys1: string | null; vaihtoehdot: string[] }, nyt: number):
  { mittaus: SkMittaus12; vastausIndeksi: number | null } | null {
  if (!s || typeof s !== "object" || !s.mittaus) return null;
  if (nyt - s.luotu > SIIRRON_IKA_MS || nyt < s.luotu - 60_000) return null;
  if (s.kohde !== p.polku) return null;
  let vastausIndeksi: number | null = null;
  if (s.vastaus) {
    /* Vastaus vain, kun osoite kantaa saman tunnisteen ja visa, kysymys ja vaihtoehto täsmäävät (vaihtoehtojen järjestys
       saa poiketa: vastaus haetaan tekstinä). Muuten mittaus säilyy, mutta visa alkaa ilman oletettua vastausta. */
    const ok = p.urlTunnus === s.id && p.quizId === s.vastaus.quizId && p.kysymys1 === s.vastaus.kysymysId;
    const i = ok ? p.vaihtoehdot.indexOf(s.vastaus.teksti) : -1;
    vastausIndeksi = i >= 0 ? i : null;
  }
  return { mittaus: s.mittaus, vastausIndeksi };
}

/** Lukee ja POISTAA siirtymän (kertakäyttöinen). */
export function kulutaSiirto(p: { quizId: string | null; kysymys1: string | null; vaihtoehdot: string[] }, nyt = Date.now()) {
  let s: Siirto | null = null;
  let urlTunnus: string | null = null;
  try {
    urlTunnus = new URLSearchParams(window.location.search).get("sk");
    s = JSON.parse(window.sessionStorage.getItem(AVAIN) ?? "null") as Siirto | null;
    if (s) window.sessionStorage.removeItem(AVAIN);
  } catch {
    s = null;
  }
  /* ?sk= pois osoitteesta, ettei jaettu tai päivitetty osoite toista mitään. */
  if (urlTunnus) {
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete("sk");
      window.history.replaceState(window.history.state, "", u.toString());
    } catch { /* no-op */ }
  }
  return tarkistaSiirto(s, { polku: window.location.pathname, urlTunnus, ...p }, nyt);
}

/* ── Mittaus (taulu seuraavaksi_tapahtumat, migraatio 20261217_suositukset_12) ───────────────────────────────────── */

export type Tapahtuma12 = "naytto" | "klikkaus" | "tulos" | "aloitus" | "toinen" | "valmis";

/** Testiliikenne (Heikki 16.12.2026): esikatselu, localhost, automaatioselain, testi-istunto tai tn_testi (myös ?testi=1).
 *  Kirjataan testi = true, ja raporttinäkymät rajaavat sen pois. */
export function onTestiliikenne(): boolean {
  try {
    const h = window.location.hostname;
    if (h !== "tietoniekka.fi" && h !== "www.tietoniekka.fi") return true;
    if (navigator.webdriver) return true;
    if (new URLSearchParams(window.location.search).get("testi") === "1") window.localStorage.setItem("tn_testi", "1");
    if (window.localStorage.getItem("tn_testi") === "1") return true;
    return (window.localStorage.getItem("tn_session_id") ?? "").startsWith("testi");
  } catch {
    return false;
  }
}

/** Vierailu: satunnainen tunniste, joka vaihtuu 30 minuutin tauon jälkeen (localStorage tn_vierailu). `uusiVisa` = tämä on
 *  vierailun seuraava loppuun pelattu visa (tulos-tapahtuma): palauttaa järjestysnumeron. Ei henkilötietoa. */
const VIERAILU = "tn_vierailu";
const VIERAILUN_TAUKO = 30 * 60 * 1000;
export function vierailu(uusiVisa = false, nyt = Date.now()): { id: string; n: number } | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(VIERAILU) ?? "null") as { id: string; viim: number; n: number } | null;
    const tuore = v && typeof v.id === "string" && nyt - v.viim < VIERAILUN_TAUKO && nyt >= v.viim - 60_000;
    const uusi = { id: tuore ? v!.id : uusiTunnus(), viim: nyt, n: (tuore ? v!.n : 0) + (uusiVisa ? 1 : 0) };
    window.localStorage.setItem(VIERAILU, JSON.stringify(uusi));
    return { id: uusi.id, n: uusi.n };
  } catch {
    return null;
  }
}

export function kirjaa12(tapahtuma: Tapahtuma12, m: Omit<SkMittaus12, "monikysymys" | "uusinta"> & { monikysymys?: boolean | null; uusinta?: boolean | null }, kohde: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    const v = vierailu(tapahtuma === "tulos");
    void fetch(`${url}/rest/v1/seuraavaksi_tapahtumat`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        tapahtuma,
        pilotti: m.pilotti,
        nakyma: "tulos",
        lahde: m.lahde.slice(0, 160) || "-",
        paikka: m.paikka,
        tyyppi: m.tyyppi,
        kohde: kohde.slice(0, 200) || "-",
        porras: m.saanto ? m.saanto.slice(0, 60) : null,
        saanto: m.saanto ? m.saanto.slice(0, 60) : null,
        versio: m.versio.slice(0, 20),
        nakyma_id: m.nakymaId,
        monikysymys: m.monikysymys ?? null,
        uusinta: m.uusinta ?? null,
        kokoelma: (m.kokoelma ?? "").slice(0, 40) || null,
        vierailu_id: v?.id ?? null,
        vierailun_visa: tapahtuma === "tulos" && v && v.n >= 1 ? Math.min(v.n, 500) : null,
        testi: onTestiliikenne(),
        mitattava: typeof m.mitattava === "boolean" ? m.mitattava : null,
        kohde_polku: m.kohdePolku ? m.kohdePolku.slice(0, 20) : null,
      }),
    }).catch(() => {});
  } catch {
    /* mittaus ei saa koskaan rikkoa sivua */
  }
}

/* ── Tuloksesta avattu seuraava peli (paikka 14, Heikki 2.1.2027) ── */
/* Aloitus ja valmis tulevat pelien yhteisestä mittauksesta (lib/pelimittaus.ts): peli ei tiedä, mistä siihen tultiin. Siirtymä
   luetaan ensimmäisestä vastauksesta, ja tietovisapelaaja (GameClient) lukee omansa itse kulutaSiirrolla. */
const SEURAAVA_PELI = 14;
let seuraava: { mittaus: SkMittaus12; kohde: string; pelimuoto: string } | null = null;

export function seuraavanAloitus(pelimuoto: string) {
  try {
    const s = JSON.parse(window.sessionStorage.getItem(AVAIN) ?? "null") as Siirto | null;
    if (s?.mittaus?.paikka !== SEURAAVA_PELI) return;
    const t = tarkistaSiirto(s, { polku: window.location.pathname, urlTunnus: null, quizId: null, kysymys1: null, vaihtoehdot: [] }, Date.now());
    window.sessionStorage.removeItem(AVAIN);
    if (!t) return;
    seuraava = { mittaus: t.mittaus, kohde: s.kohde, pelimuoto };
    kirjaa12("aloitus", t.mittaus, s.kohde);
  } catch {
    /* mittaus ei saa koskaan rikkoa peliä */
  }
}

export function seuraavanValmis(pelimuoto: string) {
  if (seuraava?.pelimuoto !== pelimuoto) return;
  kirjaa12("valmis", seuraava.mittaus, seuraava.kohde);
  seuraava = null;
}
