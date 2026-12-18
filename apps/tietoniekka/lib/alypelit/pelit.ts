// ÄLYPELIT 1.0 — pelimuodot, osoitteet ja julkaisukytkin (Heikki 18.12.2026, proto 1.4).
// Hubi /peli/alypelit, pelit /peli/alypelit/<peli>. Tavallinen moduuli: kelpaa selaimeen.
import { helsinginPaiva } from "../aika";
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

export type AlyPeliMaarittely = {
  id: AlyPeli;
  nimi: string;
  /** Pelin tunnusväri (proto 1.4). Teksti, tunnus ja väri yhdessä, ei pelkkä väri. */
  vari: string;
  /** Hubin pääpainikkeen verbi. */
  cta: string;
  /** Tulosmittarin selite ("Oikeita sijoituksia"). */
  mittari: string;
  /** Enimmäispisteet kierroksella (Sanasokkelossa ratkaistu = 1). */
  max: number;
};

export const ALYPELIT: AlyPeliMaarittely[] = [
  { id: "sanasokkelo", nimi: "Sanasokkelo", vari: "#c7abff", cta: "Etsi reitti", mittari: "Sokkelo ratkaistu", max: 1 },
  { id: "rakenna-rivi", nimi: "Rakenna rivi", vari: "#90d9ff", cta: "Rakenna rivi", mittari: "Oikeita sijoituksia", max: 4 },
  { id: "etsi-virhe", nimi: "Etsi virhe", vari: "#ff997d", cta: "Etsi virhe", mittari: "Virheitä löydetty", max: 3 },
  { id: "loyda-yhteys", nimi: "Löydä yhteys", vari: "#7ae7cd", cta: "Löydä yhteys", mittari: "Ryhmiä löydetty", max: 3 },
  { id: "joukko", nimi: "Kuka kuuluu joukkoon?", vari: "#ffce71", cta: "Ratkaise", mittari: "Joukkoja ratkaistu", max: 3 },
  { id: "leffailta", nimi: "Kuka istuu missä?", vari: "#c3ff57", cta: "Jaa paikat", mittari: "Istumajärjestyksiä ratkaistu", max: 3 },
];

export const alyPeli = (id: AlyPeli) => ALYPELIT.find((p) => p.id === id)!;
export const onAlyPeli = (s: string): s is AlyPeli => ALYPELIT.some((p) => p.id === s);
export const alyHref = (id: AlyPeli, q?: Record<string, string | undefined | null>) => {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(q ?? {})) if (v) u.set(k, v);
  const s = u.toString();
  return `${ALYPELIT_SIVU}/${id}${s ? `?${s}` : ""}`;
};

export const SOKKELO_TASOT: { id: SokkeloTaso; nimi: string }[] = [
  { id: "helppo", nimi: "Helppo" },
  { id: "keskivaikea", nimi: "Keskivaikea" },
  { id: "vaikea", nimi: "Vaikea" },
];
export const onSokkeloTaso = (s: string | null | undefined): s is SokkeloTaso => s === "helppo" || s === "keskivaikea" || s === "vaikea";

/** Pelin nimi otsikossa, kun aihe on paikkoja (Löydä yhteys -paketti: "Paikoista puhuttaessa Mitkä kuuluvat joukkoon?"). */
export const naytettavaNimi = (id: AlyPeli, paikat = false) => (id === "joukko" && paikat ? "Mitkä kuuluvat joukkoon?" : alyPeli(id).nimi);
