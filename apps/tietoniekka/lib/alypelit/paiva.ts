// ÄLYPELIT — päivän tehtävät ja tunnisteet (vain palvelimella).
// Sama päivän tehtävä kaikille Suomen ajassa (lib/aika.ts). Hubin nosto ja peli lukevat saman tehtävän tästä, joten
// kuva, nostoteksti ja ensimmäinen tehtävä ovat aina samaa versiota. Jaettu haaste kulkee tunnisteena (?t=): järjestys-
// peleissä tunniste sisältää kohteiden pysyvät id:t esitysjärjestyksessä, muissa sisällön pysyvän id:n, joten pakkojen tai
// sisällön päivitys ei muuta jo lähetettyä haastetta. Kun valmis sisältö loppuu, päivä toistaa vanhan tehtävän ja
// tehtävä merkitään uusinnaksi (uusinta = true) — ei koskaan hiljaista sekoitusta uutena sisältönä.
import { kaudella } from "../kausi";
import { ALYPELIT, ALYPELIT_ALKU } from "./pelit";
import { RIVI_AIHEET, riviAihe, virheAiheet, type RiviAihe } from "./aiheet";
import { aiheenKohteet } from "./rivit";
import { kelvollinenVirheRivi, rakennaRivi, rakennaVirheet, sekoitettu, arpoja } from "./jako";
import { SOKKELOT } from "./sisalto/sokkelot";
import { LEFFAPULMAT } from "./sisalto/leffailta";
import { YHTEYDET } from "./sisalto/yhteys";
import { JOUKKOSARJAT } from "./sisalto/joukko";
import type { AlyPeli, JoukkoSarja, LeffaPulma, RiviKohde, Sokkelo, SokkeloTaso, YhteysRuudukko } from "./tyypit";

export const SISALTOVERSIO = 1;

export const paivaIndeksi = (iso: string) => Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${ALYPELIT_ALKU}T12:00:00Z`)) / 86400000);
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
  );

const aiheTiedot = (a: RiviAihe): RiviAiheTiedot => ({
  avain: a.avain, nimi: a.nimi, mitta: a.mitta, tyyppi: a.tyyppi, kohde: a.kohde, riviKysymys: a.riviKysymys, riviNosto: a.riviNosto, kuva: a.kuva,
  virhe: a.virhe ?? null, kokoelma: a.kokoelma ?? null,
});

/* ───────── Päivän nosto ja aiheet ───────── */

/** Päivän nosto kiertää kuutta peliä. 18.12.2026 = Etsi virhe (paketin vertailupäivä). */
export function paivanNosto(iso: string): AlyPeli {
  return ALYPELIT[mod(paivaIndeksi(iso) + 2, ALYPELIT.length)].id;
}

const riviKierto = (iso: string) => RIVI_AIHEET.filter((a) => kaudella(a.kausi, iso));
/** Rakenna rivin päivän aihe (18.12.2026 Muistojen Suomi). */
export const paivanRiviAihe = (iso: string) => {
  const l = riviKierto(iso);
  return l[mod(paivaIndeksi(iso) + 1, l.length)];
};
/** Etsi virheen päivän aihe (18.12.2026 Pääministerit). */
export const paivanVirheAihe = (iso: string) => {
  const l = virheAiheet().filter((a) => kaudella(a.kausi, iso));
  return l[mod(paivaIndeksi(iso) + 3, l.length)];
};

/** Kiinteän sisällön päivän kohta: indeksi d, kunnes sisältö loppuu; sen jälkeen uusinta. */
function kohta<T>(lista: T[], d: number, perPaiva = 1): { i: number; uusinta: boolean } {
  const paivia = Math.floor(lista.length / perPaiva);
  return { i: mod(d, paivia) * perPaiva, uusinta: d >= paivia || d < 0 };
}

export const sokkelotTasolla = (taso: SokkeloTaso) => SOKKELOT.filter((s) => s.taso === taso);

/* ───────── Tehtävän rakentaminen ───────── */

export async function riviTehtava(a: RiviAihe, siemen: string, paiva: string | null): Promise<Tehtava | null> {
  const kohteet = await aiheenKohteet(a);
  const v = rakennaRivi(kohteet, siemen);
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
    case "rakenna-rivi": {
      const a = paivanRiviAihe(iso);
      return riviTehtava(a, `${iso}:rivi:${a.avain}`, iso);
    }
    case "etsi-virhe": {
      const a = paivanVirheAihe(iso);
      return virheTehtava(a, `${iso}:virhe:${a.avain}`, iso);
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

/** Vapaa peli: valittu aihe (järjestyspelit) tai satunnainen sisältö. siemen tekee arvonnasta toistettavan. */
export async function vapaaTehtava(peli: AlyPeli, o: { aihe?: string | null; siemen: string; taso?: SokkeloTaso; ohita?: string | null; laji?: string }): Promise<Tehtava | null> {
  const r = arpoja(o.siemen);
  const eri = <X extends { id: string }>(l: X[]) => (l.length > 1 ? l.filter((x) => !(o.ohita ?? "").split("_").includes(x.id)) : l);
  const yhteinen = { paiva: null, versio: SISALTOVERSIO, uusinta: false };
  if (peli === "rakenna-rivi" || peli === "etsi-virhe") {
    const a = riviAihe(o.aihe ?? "") ?? (peli === "rakenna-rivi" ? RIVI_AIHEET[0] : virheAiheet()[0]);
    if (peli === "etsi-virhe" && !a.virhe) return null;
    return peli === "rakenna-rivi" ? riviTehtava(a, o.siemen, null) : virheTehtava(a, o.siemen, null);
  }
  if (peli === "loyda-yhteys") {
    const lajin = o.laji ? YHTEYDET.filter((y) => y.laji === o.laji) : [];
    const x = sekoitettu(eri(lajin.length ? lajin : YHTEYDET), r)[0];
    return { ...yhteinen, peli, ruudukko: x, tunniste: x.id };
  }
  if (peli === "joukko") {
    const x = sekoitettu(eri(JOUKKOSARJAT), r)[0];
    return { ...yhteinen, peli, sarja: x, tunniste: x.id };
  }
  if (peli === "leffailta") {
    const paivia = Math.floor(LEFFAPULMAT.length / 3);
    let i = Math.floor(r() * paivia) * 3;
    if (paivia > 1 && (o.ohita ?? "").startsWith(LEFFAPULMAT[i].id)) i = ((i / 3 + 1) % paivia) * 3;
    const p = LEFFAPULMAT.slice(i, i + 3);
    return { ...yhteinen, peli, pulmat: p, tunniste: p.map((x) => x.id).join("_") };
  }
  const l = eri(sokkelotTasolla(o.taso ?? "helppo"));
  const x = l[Math.floor(r() * l.length)];
  return { ...yhteinen, peli, sokkelo: x, tunniste: x.id };
}

/** Aiheet, jotka pelaaja voi valita (Vaihda aihetta). Kausiaiheet vain kaudella. */
export function valittavatAiheet(peli: AlyPeli, iso: string): { avain: string; nimi: string }[] {
  if (peli === "rakenna-rivi") return riviKierto(iso).map((a) => ({ avain: a.avain, nimi: a.nimi }));
  if (peli === "etsi-virhe") return virheAiheet().filter((a) => kaudella(a.kausi, iso)).map((a) => ({ avain: a.avain, nimi: a.nimi }));
  return [];
}
