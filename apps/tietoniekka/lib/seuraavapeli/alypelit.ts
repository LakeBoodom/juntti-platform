// SEURAAVA PELI — älypelit ja päivän tietopulmat, vain palvelimella. Sudoku ja kortteli arvotaan selaimessa (jatko/Pulma.tsx), muissa
// tarjolla on vapaita tehtäviä (ei päivän tehtävien varausta), joista selain valitsee pelaamattoman. Oikea vastaus ei ole mukana.
import { VIRHE_AIHEET } from "@/lib/alypelit/aiheet";
import { arpoja, sekoitettu } from "@/lib/alypelit/jako";
import { SUDOKU_KOOT, SUDOKU_TASOT } from "@/lib/alypelit/kahvisudoku/asetukset";
import { KERROSTALO_TASOT } from "@/lib/alypelit/kerrostalo/peli";
import { vihjeTeksti } from "@/lib/alypelit/leffavihje";
import { tehtavaTunnisteesta, vapaatTunnisteet, virheTehtava, type Tehtava as AlyTehtava } from "@/lib/alypelit/paiva";
import { alyHref, alypelitNyt, alyPeli, SOKKELO_TASOT } from "@/lib/alypelit/pelit";
import { KIRJAIMIA, SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import type { AlyPeli, SokkeloTaso } from "@/lib/alypelit/tyypit";
import { pelinPerhe, perheenPelit } from "@/lib/peliperheet";
import type { Hetki, Muisti } from "./tietopelit";
import type { Ehdokas, Ryhma, Tehtava } from "./tyypit";

const iso = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Lauta korttiin. Vastaus = vaihtoehdon paikka 1…n pelin omassa järjestyksessä. */
function tehtavaksi(t: AlyTehtava): Tehtava | null {
  switch (t.peli) {
    case "etsi-virhe": return { laji: "valinta", kysymys: t.aihe.virhe!.kysymys, lisa: t.aihe.virhe!.ohje, asettelu: "rivit", vaihtoehdot: t.rivit[0].map((k) => ({ teksti: k.nimi, kuva: k.kuva ? { src: k.kuva } : null })) };
    case "loyda-yhteys": {
      const r = t.ruudukko, sanat = r.ryhmat.flatMap((g) => g.kohteet), jarjestys = sekoitettu(sanat.map((_, i) => i), arpoja(r.id));
      return { laji: "valinta", kysymys: r.laji === "musiikki" ? "Mitkä neljä biisiä ovat saman bändin?" : "Mitkä neljä kuuluvat yhteen?", asettelu: "laatat", vaihtoehdot: jarjestys.map((i) => ({ teksti: sanat[i] })) };
    }
    case "joukko": {
      const s = t.sarja, e = s.tehtavat[0];
      return { laji: "valinta", kysymys: s.otsikko === "Mitkä kuuluvat joukkoon?" ? "Mitkä kaksi paikkaa puuttuvat?" : "Ketkä kaksi puuttuvat?", lokerot: e.lahto, asettelu: "laatat", vaihtoehdot: sekoitettu([...e.oikeat, ...e.vaarat], arpoja(`${s.id}:0`)).map((teksti) => ({ teksti })) };
    }
    case "leffailta": {
      const p = t.pulmat[0];
      return { laji: "valinta", kysymys: "Kuka istuu missä?", vihjeet: p.vihjeet.map((v) => vihjeTeksti(v, p.nimet)), lokerot: ["1", "2", "3", "4", "5"], asettelu: "laatat", vaihtoehdot: p.nimet.map((teksti) => ({ teksti })) };
    }
    case "sanasokkelo": {
      const s = t.sokkelo;
      return { laji: "sokkelo", kysymys: `${iso(s.sanat[0])} ⟶ ${iso(s.sanat[s.maali])}`, sanat: s.sanat, maali: s.maali };
    }
  }
  return null;
}
function ehdokas(t: AlyTehtava | null, nimi: string, lisa: Partial<Ehdokas> = {}): Ehdokas | null {
  const tehtava = t && tehtavaksi(t);
  return tehtava && { avain: `pulma:${t.peli}:${t.tunniste}`, nimi, href: alyHref(t.peli, { t: t.tunniste, l: "tulos" }), merkki: nimi, tehtava, ...lisa };
}

const sudoku = (koko: 6 | 9 = 6, taso: (typeof SUDOKU_TASOT)[number]["id"] = "helppo"): Ehdokas => {
  const k = SUDOKU_KOOT.find((x) => x.id === koko)!, t = SUDOKU_TASOT.find((x) => x.id === taso)!;
  return { avain: `sudoku:${koko}-${taso}`, asetus: `${koko}-${taso}`, nimi: `${koko} × ${koko} ${t.selko}`, href: alyHref("kahvisudoku", { koko: String(koko), taso, l: "tulos" }), merkki: k.kahvi, laskuri: t.kahvi, tehtava: { laji: "pulma", peli: "kahvisudoku", koko, taso, kysymys: `Numerot 1–${koko} kerran joka riville, sarakkeeseen ja lohkoon.` } };
};
const kortteli = (taso: SokkeloTaso = "helppo"): Ehdokas => {
  const nimi = KERROSTALO_TASOT.find((x) => x.id === taso)!.nimi;
  return { avain: `kortteli:${taso}`, asetus: taso, nimi, href: alyHref("kerrostalokyttaaja", { taso, l: "tulos" }), merkki: nimi, tehtava: { laji: "pulma", peli: "kerrostalokyttaaja", taso, kysymys: "Rakenna talo joka pihan viereen." } };
};
const sudokuRyhma = (): Ryhma => ({ muoto: "kahvisudoku", savy: "sudoku", otsikko: "Seuraava sudoku", kaikki: null, ainaUusi: true, ehdokkaat: SUDOKU_KOOT.flatMap((k) => SUDOKU_TASOT.map((t) => sudoku(k.id, t.id))) });

/** Etsi virhe: aina uusi kierros, aiheet nappeina. Neljä kierrosta aihetta kohti tunnissa, ei juuri pelattua. */
async function virheRyhma(h: Hetki, m: Muisti, ei: string | null): Promise<Ryhma> {
  const alku = Math.floor(Math.random() * 4);
  const ehdokkaat = await Promise.all(VIRHE_AIHEET.map(async (a) => {
    for (const n of [alku, alku + 1]) {
      const e = await m(`virhe:${a.avain}:${n % 4}`, async () => ehdokas(await virheTehtava(a, `jatko:${h.leima}:${n % 4}:${a.avain}`, null), a.nimi, { asetus: a.avain, laskuri: "1/3" }));
      if (e && e.avain !== `pulma:etsi-virhe:${ei}`) return e;
    }
    return null;
  }));
  return { muoto: "etsi-virhe", savy: "aly", otsikko: "Seuraava Etsi virhe", kaikki: { href: `${alyHref("etsi-virhe")}#aihe`, teksti: `Kaikki aiheet (${VIRHE_AIHEET.length})` }, ainaUusi: true, ehdokkaat: ehdokkaat.flatMap((e) => e ?? []) };
}

const MAARA = { "loyda-yhteys": 12, joukko: 14, leffailta: 6, sanasokkelo: 5 } as const;
type Kiintea = keyof typeof MAARA;
/** Vapaat tehtävät tunnin järjestyksessä. */
const vapaat = async (peli: Kiintea, h: Hetki, taso: SokkeloTaso = "helppo", n: number = MAARA[peli]) =>
  Promise.all(sekoitettu(vapaatTunnisteet(peli, h.iso, taso), arpoja(`${h.leima}:${peli}:${taso}`)).slice(0, n).map((id) => tehtavaTunnisteesta(peli, id)));
const OTSIKKO: Record<Kiintea, string> = { "loyda-yhteys": "Seuraava Löydä yhteys", joukko: "Seuraava joukko", leffailta: "Seuraava Kuka istuu missä?", sanasokkelo: "Seuraava sokkelo" };

async function kiinteaRyhma(peli: Kiintea, h: Hetki): Promise<Ryhma> {
  const ehdokkaat = peli === "sanasokkelo"
    ? (await Promise.all(SOKKELO_TASOT.map(async (x) => (await vapaat(peli, h, x.id)).map((t) => ehdokas(t, x.nimi, { asetus: x.id }))))).flat()
    : (await vapaat(peli, h)).map((t) => ehdokas(t, t?.peli === "loyda-yhteys" ? t.ruudukko.aihe : t?.peli === "joukko" ? t.sarja.aihe : "Leffailta", peli === "loyda-yhteys" ? {} : { laskuri: "1/3" }));
  return { muoto: peli, savy: "aly", otsikko: OTSIKKO[peli], kaikki: null, ehdokkaat: ehdokkaat.flatMap((e) => e ?? []) };
}

/** Saman perheen pelaamaton pulma tänään (brief 4.2, kohta 3) hubin järjestyksessä. */
async function perheRyhma(peli: AlyPeli, h: Hetki, m: Muisti): Promise<Ryhma> {
  const perhe = pelinPerhe(peli)!, nyt = new Set<string>(alypelitNyt(h.iso).map((p) => p.id)), pelit = perheenPelit(perhe.avain), i = pelit.indexOf(peli);
  const hae = async (p: AlyPeli): Promise<Ehdokas | null> => {
    switch (p) {
      case "kahvisudoku": return sudoku();
      case "kerrostalokyttaaja": return kortteli();
      case "sanaetsiva": return { avain: "", nimi: "", href: alyHref(p, { l: "tulos" }), merkki: "", tehtava: { laji: "lauta", kysymys: SANAETSIVA.saanto, lauta: { tyyppi: "ruudukko", muoto: "sana", ruudut: [0, 1, 2].map(() => Array(KIRJAIMIA).fill(null)) }, kehote: SANAETSIVA.kehote.uusi } };
      case "etsi-virhe": return (await virheRyhma(h, m, null)).ehdokkaat[0] ?? null;
      default: return ehdokas((await vapaat(p, h, "helppo", 1))[0], "");
    }
  };
  const ehdokkaat = await Promise.all([...pelit.slice(i + 1), ...pelit.slice(0, i)].filter((p) => nyt.has(p)).map(async (p) => {
    const e = await hae(p as AlyPeli), nimi = alyPeli(p as AlyPeli).nimi;
    return e && { ...e, avain: `aly:${p}`, nimi, merkki: nimi, muoto: p, savy: SAVY[p as AlyPeli] };
  }));
  return { muoto: "alypelit", savy: "aly", otsikko: perhe.avain === "alypelit" ? "Seuraava älypeli" : "Seuraava tietopulma", kaikki: null, vainPelaamattomat: true, ehdokkaat: ehdokkaat.flatMap((e) => e ?? []) };
}
const SAVY: Record<AlyPeli, Ryhma["savy"]> = { kahvisudoku: "sudoku", kerrostalokyttaaja: "kerrostalo", sanaetsiva: "sanaetsiva", sanasokkelo: "aly", leffailta: "aly", joukko: "aly", "etsi-virhe": "aly", "loyda-yhteys": "aly" };

export async function alyRyhmat(peli: AlyPeli, h: Hetki, m: Muisti, ei: string | null): Promise<Ryhma[]> {
  switch (peli) {
    case "kahvisudoku": return [sudokuRyhma()];
    case "kerrostalokyttaaja": return [{ muoto: peli, savy: "kerrostalo", otsikko: "Seuraava kortteli", kaikki: null, ainaUusi: true, ehdokkaat: KERROSTALO_TASOT.map((x) => kortteli(x.id)) }];
    case "etsi-virhe": return [await virheRyhma(h, m, ei)];
    case "sanaetsiva": return [await perheRyhma(peli, h, m), sudokuRyhma()];
    default: return [await kiinteaRyhma(peli, h), await perheRyhma(peli, h, m)];
  }
}
