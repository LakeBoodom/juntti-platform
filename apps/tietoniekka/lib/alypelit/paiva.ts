// ÄLYPELIT — päivän tehtävät ja tunnisteet (vain palvelimella).
// Sama päivän tehtävä kaikille Suomen ajassa (lib/aika.ts). Hubin nosto ja peli lukevat saman tehtävän tästä, joten
// kuva, nostoteksti ja ensimmäinen tehtävä ovat aina samaa versiota. Jaettu haaste kulkee tunnisteena (?t=): järjestys-
// peleissä tunniste sisältää kohteiden pysyvät id:t esitysjärjestyksessä, muissa sisällön pysyvän id:n, joten pakkojen tai
// sisällön päivitys ei muuta jo lähetettyä haastetta. Kun valmis sisältö loppuu, päivä toistaa vanhan tehtävän ja
// tehtävä merkitään uusinnaksi (uusinta = true) — ei koskaan hiljaista sekoitusta uutena sisältönä.
import { helsinginPaiva } from "../aika";
import { kaudella } from "../kausi";
import { perheenPelit } from "../peliperheet";
import { ALYPELIT_ALKU, ALYPELIT_JULKAISTU, alypelitNyt } from "./pelit";
import { kerrostaloTehtava, lueKerrostaloTunniste, paivanSiemen, siemenAvaimesta, type KerrostaloTehtava } from "./kerrostalo/peli";
import { paivanSudoku, siemenAvaimesta as sudokunSiemen, sudokuTehtava, sudokuTunnisteesta, type KahvisudokuTehtava } from "./kahvisudoku/peli";
import { sanaetsivaTehtava, type SanaetsivaTehtava } from "./sanaetsiva/tehtava";
import { RIVI_AIHEET, riviAihe, virheAiheet, type RiviAihe } from "./aiheet";
import { aiheenKohteet } from "./rivit";
import { kelvollinenVirheRivi, rakennaRivi, rakennaVirheet, sekoitettu, arpoja } from "./jako";
import { SOKKELOT } from "./sisalto/sokkelot";
import { LEFFAPULMAT } from "./sisalto/leffailta";
import { YHTEYDET } from "./sisalto/yhteys";
import { JOUKKOSARJAT } from "./sisalto/joukko";
import type { AlyPeli, JoukkoSarja, LeffaPulma, RiviKohde, Sokkelo, SokkeloTaso, YhteysRuudukko } from "./tyypit";

export const SISALTOVERSIO = 1;

if (ALYPELIT_JULKAISTU && !ALYPELIT_ALKU) throw new Error("Älypelit: aseta ALYPELIT_ALKU julkaisupäivään ennen julkaisua (lib/alypelit/pelit.ts).");

/** Kalenteripäivien ero a − b (YYYY-MM-DD). */
export const paivaEro = (a: string, b: string) => Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 86400000);
/** Päivän indeksi kierrossa: julkaisupäivä = 0. Ennen julkaisua (tai alun puuttuessa) aina 0 = päivän 0 kokonaisuus. */
export const paivaIndeksi = (iso: string) => (ALYPELIT_ALKU ? Math.max(0, paivaEro(iso, ALYPELIT_ALKU)) : 0);

/** Päivän 0 suunniteltu kokonaisuus (paketin vertailunäkymä 18.12.2026). Kierto ankkuroidaan näihin avaimiin eikä
 *  kalenteripäivään, joten julkaisupäivän siirto ei muuta ensimmäistä päivää: Rakenna rivi Muistojen
 *  Suomi, Etsi virhe Pääministerit, Löydä yhteys y-001, Joukko j-001, Leffailta pulmat 1–3, Sanasokkelo kunkin tason
 *  ensimmäinen. Järjestyspelien rivit arvotaan päivän indeksistä, joten päivän 0 rivit ovat samat päivämäärästä riippumatta. */
export const PAIVA_0 = { rivi: "muistojen-suomi", virhe: "paaministerit" } as const;
const mod = (a: number, n: number) => ((a % n) + n) % n;

type Yhteinen = {
  /** Päivä, jolle tehtävä on päivän haaste (YYYY-MM-DD), tai null vapaassa pelissä. */
  paiva: string | null;
  tunniste: string;
  versio: number;
  /** Päivän sisältö on uusinta (uusi sisältö loppui). */
  uusinta: boolean;
};

export type RiviAiheTiedot = Pick<RiviAihe, "avain" | "nimi" | "mitta" | "tyyppi" | "kohde" | "riviKysymys" | "riviNosto" | "kuva"> & {
  virhe: RiviAihe["virhe"] | null;
  kokoelma: RiviAihe["kokoelma"] | null;
};

export type Tehtava = Yhteinen &
  (
    | { peli: "rakenna-rivi"; aihe: RiviAiheTiedot; kohteet: RiviKohde[] }
    | { peli: "etsi-virhe"; aihe: RiviAiheTiedot; rivit: RiviKohde[][] }
    | { peli: "loyda-yhteys"; ruudukko: YhteysRuudukko }
    | { peli: "joukko"; sarja: JoukkoSarja }
    | { peli: "leffailta"; pulmat: LeffaPulma[] }
    | { peli: "sanasokkelo"; sokkelo: Sokkelo }
    | KerrostaloTehtava
    | KahvisudokuTehtava
    | SanaetsivaTehtava
  );

const aiheTiedot = (a: RiviAihe): RiviAiheTiedot => ({
  avain: a.avain, nimi: a.nimi, mitta: a.mitta, tyyppi: a.tyyppi, kohde: a.kohde, riviKysymys: a.riviKysymys, riviNosto: a.riviNosto, kuva: a.kuva,
  virhe: a.virhe ?? null, kokoelma: a.kokoelma ?? null,
});

/* ───────── Päivän nosto ja aiheet ───────── */

/** Kierto, jonka päivä 0 on ankkuri (tai listan alku, jos ankkuri puuttuu kaudelta). */
function ankkuroitu<T>(l: T[], onAnkkuri: (x: T) => boolean, d: number): T {
  const i = Math.max(0, l.findIndex(onAnkkuri));
  return l[mod(i + d, l.length)];
}

/** Hubin viisi älypeliä päivänä iso, perheen järjestyksessä. */
export const hubinPelit = (iso: string): AlyPeli[] => {
  const nyt = new Set<string>(alypelitNyt(iso).map((p) => p.id));
  return perheenPelit("alypelit").filter((p): p is AlyPeli => nyt.has(p));
};
/** Päivän älypeli vaihtuu joka päivä perheen pelien kesken. */
export const paivanNosto = (iso: string): AlyPeli => { const l = hubinPelit(iso); return l[mod(paivaIndeksi(iso), l.length)]; };

const riviKierto = (iso: string) => RIVI_AIHEET.filter((a) => kaudella(a.kausi, iso));
/** Rakenna rivin päivän aihe (päivä 0 Muistojen Suomi). */
export const paivanRiviAihe = (iso: string) => ankkuroitu(riviKierto(iso), (a) => a.avain === PAIVA_0.rivi, paivaIndeksi(iso));
/** Etsi virheen päivän aihe (päivä 0 Pääministerit). */
export const paivanVirheAihe = (iso: string) =>
  ankkuroitu(virheAiheet().filter((a) => kaudella(a.kausi, iso)), (a) => a.avain === PAIVA_0.virhe, paivaIndeksi(iso));

/** Kiinteän sisällön päivän kohta: indeksi d, kunnes sisältö loppuu; sen jälkeen uusinta. */
function kohta<T>(lista: T[], d: number, perPaiva = 1): { i: number; uusinta: boolean } {
  const paivia = Math.floor(lista.length / perPaiva);
  return { i: mod(d, paivia) * perPaiva, uusinta: d >= paivia || d < 0 };
}

export const sokkelotTasolla = (taso: SokkeloTaso) => SOKKELOT.filter((s) => s.taso === taso);

/* ───────── Tehtävän rakentaminen ───────── */

export async function riviTehtava(a: RiviAihe, siemen: string, paiva: string | null): Promise<Tehtava | null> {
  const kohteet = await aiheenKohteet(a);
  const v = rakennaRivi(kohteet, siemen, a.tyyppi === "luku" ? 0.05 : 0);
  if (!v) return null;
  return { peli: "rakenna-rivi", aihe: aiheTiedot(a), kohteet: v, paiva, tunniste: `${a.avain}~${v.map((k) => k.id).join(".")}`, versio: SISALTOVERSIO, uusinta: false };
}

export async function virheTehtava(a: RiviAihe, siemen: string, paiva: string | null): Promise<Tehtava | null> {
  const kohteet = await aiheenKohteet(a);
  const rivit = rakennaVirheet(kohteet, siemen);
  if (!rivit) return null;
  return {
    peli: "etsi-virhe", aihe: aiheTiedot(a), rivit, paiva, versio: SISALTOVERSIO, uusinta: false,
    tunniste: `${a.avain}~${rivit.map((r) => r.map((k) => k.id).join(".")).join("_")}`,
  };
}

/** Päivän tehtävä pelille (sama kaikille). Sanasokkelossa päivän taso: oletuksena helppo. */
export async function paivanTehtava(peli: AlyPeli, iso: string, taso: SokkeloTaso = "helppo"): Promise<Tehtava | null> {
  const d = paivaIndeksi(iso);
  const yhteinen = { paiva: iso, versio: SISALTOVERSIO };
  switch (peli) {
    case "kerrostalokyttaaja":
      return kerrostaloTehtava(taso, paivanSiemen(iso, taso), iso);
    case "kahvisudoku":
      return paivanSudoku(iso);
    case "sanaetsiva":
      return sanaetsivaTehtava(iso);
    case "rakenna-rivi": {
      const a = paivanRiviAihe(iso);
      return riviTehtava(a, `paiva-${d}:rivi:${a.avain}`, iso);
    }
    case "etsi-virhe": {
      const a = paivanVirheAihe(iso);
      return virheTehtava(a, `paiva-${d}:virhe:${a.avain}`, iso);
    }
    case "loyda-yhteys": {
      const k = kohta(YHTEYDET, d);
      const r = YHTEYDET[k.i];
      return { ...yhteinen, peli, ruudukko: r, tunniste: r.id, uusinta: k.uusinta };
    }
    case "joukko": {
      const k = kohta(JOUKKOSARJAT, d);
      const s = JOUKKOSARJAT[k.i];
      return { ...yhteinen, peli, sarja: s, tunniste: s.id, uusinta: k.uusinta };
    }
    case "leffailta": {
      const k = kohta(LEFFAPULMAT, d, 3);
      const p = LEFFAPULMAT.slice(k.i, k.i + 3);
      return { ...yhteinen, peli, pulmat: p, tunniste: p.map((x) => x.id).join("_"), uusinta: k.uusinta };
    }
    case "sanasokkelo": {
      const l = sokkelotTasolla(taso);
      const k = kohta(l, d);
      return { ...yhteinen, peli, sokkelo: l[k.i], tunniste: l[k.i].id, uusinta: k.uusinta };
    }
  }
}

/** Tehtävä jaetusta tunnisteesta (?t=). Virheellinen tai vanhentunut tunniste → null (sivu näyttää päivän tehtävän). */
export async function tehtavaTunnisteesta(peli: AlyPeli, t: string): Promise<Tehtava | null> {
  /* Sanaetsivässä vain päivän tehtävä, ei jaettuja eikä vapaita. */
  if (peli === "sanaetsiva") return null;
  if (peli === "kerrostalokyttaaja") {
    const k = lueKerrostaloTunniste(t);
    return k && kerrostaloTehtava(k.taso, k.siemen, null);
  }
  if (peli === "kahvisudoku") return sudokuTunnisteesta(t, helsinginPaiva().iso);
  const yhteinen = { paiva: null, versio: SISALTOVERSIO, uusinta: false, tunniste: t };
  if (peli === "rakenna-rivi" || peli === "etsi-virhe") {
    const [avain, ids] = t.split("~");
    const a = riviAihe(avain ?? "");
    if (!a || !ids) return null;
    const kohteet = await aiheenKohteet(a);
    const kartta = new Map(kohteet.map((k) => [k.id, k]));
    const hae = (s: string) => s.split(".").map((id) => kartta.get(id) ?? null);
    if (peli === "rakenna-rivi") {
      const v = hae(ids);
      if (v.length !== 6 || v.some((k) => !k) || new Set(v.map((k) => k!.arvo)).size !== 6) return null;
      return { ...yhteinen, peli, aihe: aiheTiedot(a), kohteet: v as RiviKohde[] };
    }
    if (!a.virhe) return null;
    const rivit = ids.split("_").map(hae);
    if (rivit.length !== 3 || rivit.some((r) => r.some((k) => !k) || !kelvollinenVirheRivi(r as RiviKohde[]))) return null;
    return { ...yhteinen, peli, aihe: aiheTiedot(a), rivit: rivit as RiviKohde[][] };
  }
  if (peli === "loyda-yhteys") {
    const r = YHTEYDET.find((x) => x.id === t);
    return r ? { ...yhteinen, peli, ruudukko: r } : null;
  }
  if (peli === "joukko") {
    const s = JOUKKOSARJAT.find((x) => x.id === t);
    return s ? { ...yhteinen, peli, sarja: s } : null;
  }
  if (peli === "leffailta") {
    const p = t.split("_").map((id) => LEFFAPULMAT.find((x) => x.id === id));
    return p.length === 3 && p.every(Boolean) ? { ...yhteinen, peli, pulmat: p as LeffaPulma[] } : null;
  }
  const s = SOKKELOT.find((x) => x.id === t);
  return s ? { ...yhteinen, peli, sokkelo: s } : null;
}

/* ───────── Vapaa peli: päivän tehtävien varaus (Heikki 18.12.2026) ─────────
 * Kiinteän sisällön peleissä (Löydä yhteys, Joukko, Leffailta, Sanasokkelo) tämän päivän ja seuraavien VARAUS_PAIVAT
 * päivän tehtävät on varattu päivän peleille: vapaa peli ja kokoelmanostot eivät arvo niitä, joten tuleva päivän tehtävä
 * ei ole pelaajalle jo tuttu. Kaikki muu on vapaasti pelattavissa, myös myöhemmin päivän tehtäviksi tulevat. Jos sisältöä
 * on niin vähän, että kaikki olisi varattu, varaus lyhenee kaukaisimmasta päästä (päivä +7 vapautuu ensin), ja viimeisenä
 * keinona koko sisältö kelpaa. Rakenna rivi ja Etsi virhe kootaan aina uudelleen, joten niissä ei varausta. Haastelinkit
 * (?t=) avaavat aina juuri jaetun tehtävän varauksesta riippumatta. */
export const VARAUS_PAIVAT = 7;
export type KiinteaPeli = "loyda-yhteys" | "joukko" | "leffailta" | "sanasokkelo";
export const onKiinteaPeli = (p: AlyPeli): p is KiinteaPeli => p !== "rakenna-rivi" && p !== "etsi-virhe" && p !== "kerrostalokyttaaja" && p !== "sanaetsiva" && p !== "kahvisudoku";

/** Pelin vapaan pelin pooli tunnisteina (Leffailta: kolmen pulman setit, Sanasokkelo: valittu taso). */
function pooli(peli: KiinteaPeli, taso: SokkeloTaso): string[] {
  if (peli === "loyda-yhteys") return YHTEYDET.map((x) => x.id);
  if (peli === "joukko") return JOUKKOSARJAT.map((x) => x.id);
  if (peli === "sanasokkelo") return sokkelotTasolla(taso).map((x) => x.id);
  const l: string[] = [];
  for (let i = 0; i + 3 <= LEFFAPULMAT.length; i += 3) l.push(LEFFAPULMAT.slice(i, i + 3).map((x) => x.id).join("_"));
  return l;
}

/** Päivän d tehtävän tunniste (sama kuin paivanTehtava antaa). */
export function paivanTunniste(peli: KiinteaPeli, d: number, taso: SokkeloTaso): string {
  const l = pooli(peli, taso);
  return l[kohta(l, d).i];
}

/** Varauksen ydin (puhdas, testattava): lista − päivien d … d + n tehtävät, n = VARAUS_PAIVAT … 0 kunnes jotain jää.
 *  Jos mitään ei jää edes pelkällä tämän päivän varauksella → koko lista. viimeisenaKaikki = false (kokoelmanosto):
 *  ei lyhennystä eikä koko listaa, vaan tyhjä → nostoa ei näytetä. */
export function vapaatVarauksella(lista: string[], paivan: (d: number) => string, d: number, viimeisenaKaikki = true): string[] {
  for (let n = VARAUS_PAIVAT; n >= (viimeisenaKaikki ? 0 : VARAUS_PAIVAT); n--) {
    const v = new Set<string>();
    for (let i = 0; i <= n; i++) v.add(paivan(d + i));
    const vapaat = lista.filter((x) => !v.has(x));
    if (vapaat.length) return vapaat;
  }
  return viimeisenaKaikki ? lista : [];
}

function vapaatListasta(peli: KiinteaPeli, iso: string, taso: SokkeloTaso, lista: string[], viimeisenaKaikki = true): string[] {
  return vapaatVarauksella(lista, (d) => paivanTunniste(peli, d, taso), paivaIndeksi(iso), viimeisenaKaikki);
}

/** Päivälle d varatut tunnisteet (tarkistusskriptille). */
export const varatutPaivalle = (peli: KiinteaPeli, d: number, taso: SokkeloTaso = "helppo") =>
  new Set(Array.from({ length: VARAUS_PAIVAT + 1 }, (_, i) => paivanTunniste(peli, d + i, taso)));
/** Vapaat päivälle d (tarkistusskriptille; sama kuin vapaatTunnisteet päivän indeksillä d). */
export const vapaatPaivalle = (peli: KiinteaPeli, d: number, taso: SokkeloTaso = "helppo", lista = pooli(peli, taso), viimeisenaKaikki = true) =>
  vapaatVarauksella(lista, (x) => paivanTunniste(peli, x, taso), d, viimeisenaKaikki);

/** Vapaan pelin tunnisteet pelille (selain valitsee näistä pelaamattoman). Järjestyspeleissä tyhjä = rajoittamaton. */
export function vapaatTunnisteet(peli: AlyPeli, iso: string, taso: SokkeloTaso = "helppo"): string[] {
  return onKiinteaPeli(peli) ? vapaatListasta(peli, iso, taso, pooli(peli, taso)) : [];
}

/** Vapaa peli: valittu aihe (järjestyspelit) tai sisältö vapaasta poolista. Selaimen valinta (valinta) hyväksytään vain,
 *  jos se on vapaa; muuten arvonta siemenellä (toistettava), ohita-tunnisteet pois jos muuta on jäljellä. laji rajaa
 *  kokoelmanoston (Löydä yhteys); jos lajin kaikki tehtävät ovat varattuja, nostoa ei näytetä (null). */
export async function vapaaTehtava(peli: AlyPeli, o: {
  aihe?: string | null; siemen: string; taso?: SokkeloTaso; ohita?: string | null; laji?: string; valinta?: string | null; iso: string;
}): Promise<Tehtava | null> {
  if (peli === "sanaetsiva") return sanaetsivaTehtava(o.iso);
  if (peli === "kerrostalokyttaaja") return kerrostaloTehtava(o.taso ?? "helppo", siemenAvaimesta(`vapaa:${o.siemen}`), null);
  if (peli === "kahvisudoku") return sudokuTehtava(6, "helppo", sudokunSiemen(`vapaa:${o.siemen}`), null);
  const r = arpoja(o.siemen);
  const yhteinen = { paiva: null, versio: SISALTOVERSIO, uusinta: false };
  if (!onKiinteaPeli(peli)) {
    const a = riviAihe(o.aihe ?? "") ?? (peli === "rakenna-rivi" ? RIVI_AIHEET[0] : virheAiheet()[0]);
    if (peli === "etsi-virhe" && !a.virhe) return null;
    return peli === "rakenna-rivi" ? riviTehtava(a, o.siemen, null) : virheTehtava(a, o.siemen, null);
  }
  const taso = o.taso ?? "helppo";
  let vapaat: string[];
  if (peli === "loyda-yhteys" && o.laji) {
    vapaat = vapaatListasta(peli, o.iso, taso, YHTEYDET.filter((y) => y.laji === o.laji).map((y) => y.id), false);
    if (!vapaat.length) return null;
  } else vapaat = vapaatTunnisteet(peli, o.iso, taso);
  let id: string | undefined = o.valinta && vapaat.includes(o.valinta) ? o.valinta : undefined;
  if (!id) {
    const ohita = new Set((o.ohita ?? "").split("."));
    const muut = vapaat.filter((x) => !ohita.has(x) && !ohita.has(x.split("_")[0]));
    id = sekoitettu(muut.length ? muut : vapaat, r)[0];
  }
  const t = await tehtavaTunnisteesta(peli, id);
  return t && t.peli !== "sanaetsiva" ? { ...t, ...yhteinen } : null;
}

/** Aiheet, jotka pelaaja voi valita (Vaihda aihetta). Kausiaiheet vain kaudella. */
export function valittavatAiheet(peli: AlyPeli, iso: string): { avain: string; nimi: string }[] {
  if (peli === "rakenna-rivi") return riviKierto(iso).map((a) => ({ avain: a.avain, nimi: a.nimi }));
  if (peli === "etsi-virhe") return virheAiheet().filter((a) => kaudella(a.kausi, iso)).map((a) => ({ avain: a.avain, nimi: a.nimi }));
  return [];
}
