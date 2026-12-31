// ÄLYPELIT 1.0 — pelimuodot, osoitteet ja julkaisukytkin (Heikki 18.12.2026, proto 1.4).
// Hubi /peli/alypelit, pelit /peli/alypelit/<peli>. Tavallinen moduuli: kelpaa selaimeen.
import { helsinginPaiva } from "../aika";
import { pelinPerhe } from "../peliperheet";
import { KAHVISUDOKU } from "./kahvisudoku/asetukset";
import { SANAETSIVA } from "./sanaetsiva/asetukset";
import type { AlyPeli, SokkeloTaso } from "./tyypit";

export const ALYPELIT_SIVU = "/peli/alypelit";

/** Julkaisu (Heikki 18.12.2026): Älypelit avautuvat tuotannossa automaattisesti julkaisupäivänä 19.12.2026 klo 00.00
 *  Suomen aikaa. Ehto luetaan pyynnön hetkellä (ei moduulin latauksessa), joten jo käynnissä oleva palvelin ja selain
 *  avaavat pelit keskiyöllä ilman uutta julkaisua. Välimuistissa olevat sivut päivittää kertaluonteinen ajastus
 *  /api/alypelit/avaa (vercel.json, 18.12. klo 22.01 UTC = 19.12. klo 00.01 Suomen aikaa).
 *  Esikatselussa ja paikallisesti aina päällä. Hätäpiilotus: ALYPELIT_JULKAISTU = false. */
export const ALYPELIT_JULKAISTU = true;

/** Päivälaskennan alku = todellinen julkaisupäivä (YYYY-MM-DD), päivä 0 (Heikki 18.12.2026). Ennen tätä päivää
 *  esikatselu näyttää päivän 0 kokonaisuuden, joten julkaisupäivänä pelaajat saavat juuri sen, mikä hyväksyttiin. */
export const ALYPELIT_ALKU: string | null = "2026-12-19";

export const alypelitNakyvissa = (nyt: Date = new Date()) =>
  process.env.NEXT_PUBLIC_VERCEL_ENV !== "production" ||
  (ALYPELIT_JULKAISTU && ALYPELIT_ALKU !== null && helsinginPaiva(nyt).iso >= ALYPELIT_ALKU);

/* ───────── Kerrostalokyttääjä ja Älypassi 6 → 7 (Heikki 22.12.2026) ─────────
 * Peli, passin seitsemäs merkintä, hubin nosto, etusivun banneri ja Valitse peli -ryhmä aukeavat yhtä aikaa Suomen
 * keskiyöllä, joten kenenkään passi ei muutu kesken päivän. Julkaisu: aseta päivä (YYYY-MM-DD) ja vercel.json-ajastus
 * /api/alypelit/avaa edellisen päivän klo 22.01 UTC:hen (kesäajalla 21.01). null = tuotannossa piilossa. */
export const KERROSTALO_ALKU: string | null = "2026-12-22";
const TUOTANNOSSA = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
/** Esikatselussa ja paikallisesti auki hyväksymispäivästä alkaen. */
export const kerrostaloAlku = (): string | null => (TUOTANNOSSA ? KERROSTALO_ALKU : "2026-12-22");
export const kerrostaloNakyvissa = (iso: string = helsinginPaiva().iso) => {
  const alku = kerrostaloAlku();
  return alku !== null && iso >= alku;
};

/** Kahvisudoku: tuotannossa asetustiedoston alkupäivästä, esikatselussa ja paikallisesti rakennuspäivästä alkaen. */
export const kahvisudokuNakyvissa = (iso: string = helsinginPaiva().iso) => iso >= (TUOTANNOSSA ? KAHVISUDOKU.alku : "2026-12-31");
/** Sanaetsivä avautuu tuotannossa päivän vaihtuessa kuten Kerrostalokyttääjä, esikatselussa ja paikallisesti rakennuspäivästä alkaen. */
export const sanaetsivaNakyvissa = (iso: string = helsinginPaiva().iso) => iso >= (TUOTANNOSSA ? SANAETSIVA.alku : "2026-12-31");

export type AlyPeliMaarittely = {
  id: AlyPeli;
  /** Osoitteen loppuosa, jos eri kuin id. */
  osoite?: string;
  nimi: string;
  /** Pelin tunnusväri (proto 1.4). Teksti, tunnus ja väri yhdessä, ei pelkkä väri. */
  vari: string;
  /** Hubin pääpainikkeen verbi. */
  cta: string;
  /** Tulosmittarin selite ("Virheitä löydetty"). */
  mittari: string;
  /** Enimmäispisteet kierroksella (Sanasokkelossa ratkaistu = 1). */
  max: number;
};

/** Kaikki pelit, myös vielä julkaisemattomat. Näkyvät pelit: alypelitNyt(), Älypassi: passinPelit(). */
export const ALYPELIT: AlyPeliMaarittely[] = [
  { id: "kerrostalokyttaaja", nimi: "Kerrostalokyttääjä", vari: "#ffb27a", cta: "Ala rakentaa", mittari: "Kortteli ratkaistu", max: 1 },
  { id: "sanaetsiva", osoite: SANAETSIVA.osoite, nimi: SANAETSIVA.nimi, vari: SANAETSIVA.tekstivari, cta: SANAETSIVA.kehote.uusi, mittari: "Sana ratkaistu", max: 1 },
  { id: "sanasokkelo", nimi: "Sanasokkelo", vari: "#c7abff", cta: "Etsi reitti", mittari: "Sokkelo ratkaistu", max: 1 },
  { id: "kahvisudoku", nimi: KAHVISUDOKU.nimi, vari: KAHVISUDOKU.vari, cta: KAHVISUDOKU.kehote.pelaamatta, mittari: "Sudoku ratkaistu", max: 1 },
  { id: "etsi-virhe", nimi: "Etsi virhe", vari: "#ff997d", cta: "Etsi virhe", mittari: "Virheitä löydetty", max: 3 },
  { id: "loyda-yhteys", nimi: "Löydä yhteys", vari: "#7ae7cd", cta: "Löydä yhteys", mittari: "Ryhmiä löydetty", max: 3 },
  { id: "joukko", nimi: "Kuka kuuluu joukkoon?", vari: "#ffce71", cta: "Ratkaise", mittari: "Joukkoja ratkaistu", max: 3 },
  { id: "leffailta", nimi: "Kuka istuu missä?", vari: "#c3ff57", cta: "Jaa paikat", mittari: "Istumajärjestyksiä ratkaistu", max: 3 },
];

/** Osoitteessa /peli/alypelit/<peli> auki olevat pelit: sivukartta ja ehdotukset. Mukana Tietopelien päivän tietopulmat. */
export const alypelitNyt = (iso: string = helsinginPaiva().iso) =>
  ALYPELIT.filter((p) => (p.id === "kerrostalokyttaaja" ? kerrostaloNakyvissa(iso) : p.id === "sanaetsiva" ? sanaetsivaNakyvissa(iso) : p.id === "kahvisudoku" ? kahvisudokuNakyvissa(iso) : true));
/** Kuuluuko peli Älypelit-perheeseen (lib/peliperheet.ts)? Päivän tietopulmat kuuluvat Tietopeleihin. */
export const onAlypeli = (id: AlyPeli) => pelinPerhe(id)?.avain === "alypelit";
/** Älypassin pelit ja koko lasketaan pelilistasta, ei kattoa (brief 30.12.2026). */
export const passinPelit = (iso?: string) => alypelitNyt(iso).filter((p) => onAlypeli(p.id));
export const passinKoko = (iso?: string) => passinPelit(iso).length;

export const alyPeli = (id: AlyPeli) => ALYPELIT.find((p) => p.id === id)!;
/** Osoitteen loppuosa → peli. */
export const peliOsoitteesta = (s: string): AlyPeli | null => ALYPELIT.find((p) => (p.osoite ?? p.id) === s)?.id ?? null;
export const alyHref = (id: AlyPeli, q?: Record<string, string | undefined | null>) => {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(q ?? {})) if (v) u.set(k, v);
  const s = u.toString();
  return `${ALYPELIT_SIVU}/${alyPeli(id).osoite ?? id}${s ? `?${s}` : ""}`;
};

export const SOKKELO_TASOT: { id: SokkeloTaso; nimi: string }[] = [
  { id: "helppo", nimi: "Helppo" },
  { id: "keskivaikea", nimi: "Keskivaikea" },
  { id: "vaikea", nimi: "Vaikea" },
];
export const onSokkeloTaso = (s: string | null | undefined): s is SokkeloTaso => s === "helppo" || s === "keskivaikea" || s === "vaikea";

/** Pelin nimi otsikossa, kun aihe on paikkoja (Löydä yhteys -paketti: "Paikoista puhuttaessa Mitkä kuuluvat joukkoon?"). */
export const naytettavaNimi = (id: AlyPeli, paikat = false) => (id === "joukko" && paikat ? "Mitkä kuuluvat joukkoon?" : alyPeli(id).nimi);
