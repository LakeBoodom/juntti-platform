// KAHVITAUKO — ohjelmallisesti muodostettavat ajankohtaiset kysymykset (Heikki 19.12.2026, vaihtoehdot 4 ja 6).
// Ei tekoälyä eikä kuluja: kysymys, vaihtoehdot ja selitys muodostetaan rakenteisesta datasta, ja tarkistus laskee
// oikean vastauksen uudelleen samasta datasta. Mitään ei keksitä: jos data ei riitä yksiselitteiseen kysymykseen,
// tulos on { virhe } ja paikka jää varapainoksen kysymykselle.
//
// Lähteet (käyttöehdot: docs/KAHVITAUKO_KUSTANNUKSET.md): sää = Ilmatieteen laitoksen avoin data (CC BY 4.0),
// syntymäpäivät = Wikidata (CC0) + suomenkielinen Wikipedia, tulokset = sarjan virallinen tulospalvelu + toinen lähde,
// vuosipäivät = Wikidata/Wikipedia. Hakuadapterit lisätään, kun lähteet on hyväksytty; tämä moduuli ei hae verkosta.
import { kysymyksenVirheet, lyhennaNimi, RAJAT, type Havainto } from "../tarkistukset";
import type { KysymysSisalto, Lahde, Nro } from "../tyypit";

export type LahdeViite = { nimi: string; url: string; ensisijainen?: boolean };

export type SaaData = {
  tyyppi: "saa";
  /** Havaintopäivä (tavallisesti eilen). */
  havaintopvm: string;
  /** "alin" talvella, "ylin" kesällä. */
  suure: "alin" | "ylin";
  /** Asemakohtaiset ääriarvot (°C) koko maasta. */
  asemat: Array<{ asema: string; paikkakunta: string; arvo: number }>;
  lahde: LahdeViite;
};

export type SyntymapaivaData = {
  tyyppi: "syntymapaiva";
  henkilot: Array<{
    nimi: string; syntynyt: string; kuvaus: string; lahteet: LahdeViite[];
    /** Tunnettuus (esim. Wikidatan kieliversioiden määrä). Suosii tunnettua päivänsankaria ja harhautuksia. */
    tunnettuus?: number;
    suomalainen?: boolean;
  }>;
};

export type TulosData = {
  tyyppi: "tulos";
  sarja: string;
  pelattu: string;
  koti: string;
  vieras: string;
  koti_maalit: number;
  vieras_maalit: number;
  /** Jatkoaika tai voittolaukaukset. */
  lisa: "ja" | "vl" | null;
  lahteet: LahdeViite[];
};

export type VuosipaivaData = {
  tyyppi: "vuosipaiva";
  /** Toimituksen hyväksymä kysymysteksti ("Minä vuonna …?"), ei mallin kirjoittama. */
  kysymys: string;
  /** Tapahtumapäivä (YYYY-MM-DD). */
  tapahtui: string;
  selitys: string;
  lahteet: LahdeViite[];
};

export type OhjelmaData = SaaData | SyntymapaivaData | TulosData | VuosipaivaData;

export type Ohjelmallinen =
  | { ok: true; sisalto: KysymysSisalto; lahteet: Lahde[]; oikeaArvo: string }
  | { ok: false; virhe: string };

// ── apurit ───────────────────────────────────────────────────────────────────────────────────────────────────────────

const pvmFi = (iso: string) => { const [, m, d] = iso.split("-").map(Number); return `${d}.${m}.`; };
const vuosi = (iso: string) => Number(iso.slice(0, 4));
const kkpv = (iso: string) => iso.slice(5, 10);
const lampo = (x: number) => `${x < 0 ? "−" : ""}${Math.abs(x).toLocaleString("fi-FI", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;

/** Päiväkohtainen deterministinen sekoitus: sama päivä ja data → sama kysymys (toistettava tarkistus). */
function siemen(s: string): () => number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
function sekoita<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function lahteiksi(viitteet: LahdeViite[], haettu: string, tapahtuma: string | null, vaite: string, arvo: string): Lahde[] {
  return viitteet.map((l) => ({
    url: l.url, nimi: l.nimi, ensisijainen: !!l.ensisijainen, alkupera: new URL(l.url).hostname,
    julkaistu_at: null, haettu_at: haettu, tapahtuma_at: tapahtuma, vaite, kohta: `${vaite} (${arvo})`.slice(0, 300),
  }));
}

function kysymys(nro: Nro, osat: { aihe: string; juonto: string; kysymys: string; vaihtoehdot: string[]; oikea: number; selitys: string; lahde: LahdeViite }): KysymysSisalto {
  return {
    nro, paikka: "ajankohtaista", aihe: osat.aihe, juonto: osat.juonto, kysymys: osat.kysymys, vaihtoehdot: osat.vaihtoehdot,
    oikea: osat.oikea, selitys: osat.selitys, lahde_nimi: lyhennaNimi(osat.lahde.nimi), lahde_url: osat.lahde.url,
    jatko: null, kuva: null, kuva_alt: null, kuva_oikeus: null, peli: null, quiz_id: null, question_id: null,
  };
}

/** Oikea vastaus satunnaiseen (mutta toistettavaan) kohtaan. */
function asettele(oikea: string, vaarat: string[], r: () => number): { vaihtoehdot: string[]; oikea: number } {
  const v = sekoita([oikea, ...vaarat], r);
  return { vaihtoehdot: v, oikea: v.indexOf(oikea) };
}

// ── generaattorit ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Eilinen ääriarvo: "Millä paikkakunnalla mitattiin … alin lämpötila?". Vaatii selvän eron (≥ 0,5 °C toiseksi alimpaan
 *  ja ≥ 3 °C harhautuksiin), jotta vastaus ei riipu pyöristyksestä tai myöhemmin korjatusta havainnosta. */
function saa(d: SaaData, pvm: string, nro: Nro, haettu: string): Ohjelmallinen {
  const kerroin = d.suure === "alin" ? 1 : -1;
  const parhaat = new Map<string, { asema: string; arvo: number }>();
  for (const a of d.asemat) {
    const nyk = parhaat.get(a.paikkakunta);
    if (!nyk || kerroin * a.arvo < kerroin * nyk.arvo) parhaat.set(a.paikkakunta, { asema: a.asema, arvo: a.arvo });
  }
  const jarj = [...parhaat.entries()].sort((x, y) => kerroin * (x[1].arvo - y[1].arvo));
  if (jarj.length < 4) return { ok: false, virhe: "Liian vähän paikkakuntia" };
  const [voittaja, toinen] = jarj;
  if (Math.abs(voittaja[1].arvo - toinen[1].arvo) < 0.5) return { ok: false, virhe: "Ääriarvo ei ole yksiselitteinen (ero alle 0,5 °C)" };
  const r = siemen(`saa:${pvm}`);
  const ehdokkaat = jarj.filter(([, x]) => Math.abs(x.arvo - voittaja[1].arvo) >= 3).map(([p]) => p);
  if (ehdokkaat.length < 3) return { ok: false, virhe: "Harhautuksiksi ei löydy selvästi eri lukemia" };
  const vaarat = sekoita(ehdokkaat, r).slice(0, 3);
  const { vaihtoehdot, oikea } = asettele(voittaja[0], vaarat, r);
  const sana = d.suure === "alin" ? "alin" : "ylin";
  const vaite = `Suomen ${sana} lämpötila ${pvmFi(d.havaintopvm)} mitattiin paikkakunnalla ${voittaja[0]} (${voittaja[1].asema}): ${lampo(voittaja[1].arvo)}`;
  return {
    ok: true, oikeaArvo: voittaja[0],
    lahteet: lahteiksi([{ ...d.lahde, ensisijainen: true }], haettu, `${d.havaintopvm}T12:00:00Z`, vaite, voittaja[0]),
    sisalto: kysymys(nro, {
      aihe: `Sää ${pvmFi(d.havaintopvm)}`, juonto: d.suure === "alin" ? "Eilinen pakkaslukema" : "Eilinen hellelukema",
      kysymys: `Millä paikkakunnalla mitattiin ${pvmFi(d.havaintopvm)} Suomen ${sana} lämpötila?`, vaihtoehdot, oikea,
      selitys: `${vaite}. Lähde: Ilmatieteen laitoksen avoin data (CC BY 4.0).`, lahde: d.lahde,
    }),
  };
}

/** Päivän tasavuosia täyttävä henkilö. Vaatii vähintään kaksi lähdettä (esim. Wikidata ja suomenkielinen Wikipedia)
 *  jokaiselta vaihtoehdossa olevalta henkilöltä, koska väärätkin vaihtoehdot väittävät henkilön iän. */
function syntymapaiva(d: SyntymapaivaData, pvm: string, nro: Nro, haettu: string): Ohjelmallinen {
  const ika = (s: string) => vuosi(pvm) - vuosi(s);
  const tanaan = d.henkilot.filter((h) => kkpv(h.syntynyt) === kkpv(pvm) && h.lahteet.length >= 2 && ika(h.syntynyt) > 0);
  // Päivänsankari: suomalainen ja tunnettu ensin, tasavuodet lisäpisteinä (ei pakollisia: tunnettu 44-vuotias on
  // kiinnostavampi kuin tuntematon 50-vuotias). Ilman tunnettuustietoa vanha sääntö: vain tasavuodet.
  const pisteet = (h: (typeof tanaan)[number]) => {
    const n = ika(h.syntynyt);
    return (h.suomalainen ? 30 : 0) + Math.min(h.tunnettuus ?? 0, 100) / 2 + (n % 10 === 0 ? 25 : n % 5 === 0 ? 15 : 0);
  };
  const tunnettuusTiedossa = tanaan.some((h) => h.tunnettuus != null);
  const ehdolla = tunnettuusTiedossa ? [...tanaan].sort((a, b) => pisteet(b) - pisteet(a) || a.nimi.localeCompare(b.nimi))
    : tanaan.filter((h) => ika(h.syntynyt) % 10 === 0).concat(tanaan.filter((h) => ika(h.syntynyt) % 10 === 5));
  const tasa = ehdolla;
  if (!tasa.length) return { ok: false, virhe: "Ei tasavuosia täyttävää, kahdesta lähteestä vahvistettua henkilöä" };
  const r = siemen(`syntymapaiva:${pvm}`);
  const sankari = tasa[0];
  const n = ika(sankari.syntynyt);
  const muut = tanaan.filter((h) => h !== sankari && Math.abs(ika(h.syntynyt) - n) >= 3);
  if (muut.length < 3) return { ok: false, virhe: "Harhautuksiksi ei ole kolmea muuta saman päivän henkilöä selvästi eri iässä" };
  // Harhautukset: samaa ryhmää kuin päivänsankari (suomalainen ↔ suomalaiset), jotta ainoa suomalainen ei paljasta
  // vastausta; ryhmän sisällä tunnetuimmat (jos tiedossa), muuten satunnaiset.
  const sama = (h: (typeof muut)[number]) => (!!h.suomalainen === !!sankari.suomalainen ? 1 : 0);
  const vaarat = (tunnettuusTiedossa
    ? [...muut].sort((a, b) => sama(b) - sama(a) || (b.tunnettuus ?? 0) - (a.tunnettuus ?? 0) || a.nimi.localeCompare(b.nimi))
    : sekoita(muut, r)).slice(0, 3).map((h) => h.nimi);
  const { vaihtoehdot, oikea } = asettele(sankari.nimi, vaarat, r);
  const [y, m, dd] = sankari.syntynyt.split("-").map(Number);
  const vaite = `${sankari.nimi} (${sankari.kuvaus}) syntyi ${dd}.${m}.${y} ja täyttää ${n} vuotta`;
  return {
    ok: true, oikeaArvo: sankari.nimi,
    lahteet: lahteiksi(sankari.lahteet, haettu, null, vaite, sankari.nimi),
    sisalto: kysymys(nro, {
      aihe: `${sankari.nimi} ${n} v`.slice(0, RAJAT.aihe), juonto: "Onnea päivänsankarille",
      kysymys: `Kuka heistä täyttää tänään ${n} vuotta?`, vaihtoehdot, oikea,
      selitys: `${vaite}. Muut vaihtoehdot ovat syntyneet samana päivänä eri vuosina.`, lahde: sankari.lahteet[0],
    }),
  };
}

/** Ottelun lopputulos. Väärät vaihtoehdot ovat lähellä oikeaa tulosta, mutta eivät koskaan sama tulos. */
function tulos(d: TulosData, pvm: string, nro: Nro, haettu: string): Ohjelmallinen {
  if (d.lahteet.length < 2 || !d.lahteet.some((l) => l.ensisijainen)) return { ok: false, virhe: "Tulos vaatii kaksi lähdettä, joista yksi virallinen tulospalvelu" };
  const a = d.koti_maalit, b = d.vieras_maalit;
  const oikea = `${a}–${b}`;
  const r = siemen(`tulos:${pvm}:${d.koti}`);
  const vaihdot: Array<[number, number]> = [[b, a], [a + 1, b], [a, b + 1], [a + 1, b + 1], [Math.max(0, a - 1), b], [a, Math.max(0, b - 1)], [a + 2, b]];
  const vaarat = [...new Set(sekoita(vaihdot, r).map(([x, y]) => `${x}–${y}`))].filter((t) => t !== oikea).slice(0, 3);
  if (vaarat.length < 3) return { ok: false, virhe: "Harhautuksia ei saatu muodostettua" };
  const asettelu = asettele(oikea, vaarat, r);
  const lisa = d.lisa === "ja" ? " jatkoajalla" : d.lisa === "vl" ? " voittolaukauskilpailun jälkeen" : "";
  const vaite = `${d.sarja}: ${d.koti}–${d.vieras} ${pvmFi(d.pelattu)} päättyi ${oikea}${lisa}`;
  return {
    ok: true, oikeaArvo: oikea,
    lahteet: lahteiksi(d.lahteet, haettu, `${d.pelattu}T18:00:00Z`, vaite, oikea),
    sisalto: kysymys(nro, {
      aihe: `${d.koti}–${d.vieras}`.slice(0, RAJAT.aihe), juonto: `Eilen ${d.sarja}ssa`.slice(0, RAJAT.juonto),
      kysymys: `Miten päättyi ${d.sarja}-ottelu ${d.koti}–${d.vieras} ${pvmFi(d.pelattu)}?`, ...asettelu,
      selitys: `${vaite}.`, lahde: d.lahteet.find((l) => l.ensisijainen) ?? d.lahteet[0],
    }),
  };
}

/** Vuosipäivä: "Minä vuonna …?". Kysymysteksti tulee toimituksen hyväksymästä datasta; vuodet lasketaan koodilla. */
function vuosipaiva(d: VuosipaivaData, pvm: string, nro: Nro, haettu: string): Ohjelmallinen {
  if (kkpv(d.tapahtui) !== kkpv(pvm)) return { ok: false, virhe: "Vuosipäivä ei ole tänään" };
  if (d.lahteet.length < 2) return { ok: false, virhe: "Vuosipäivä vaatii kaksi lähdettä" };
  const v = vuosi(d.tapahtui);
  const r = siemen(`vuosipaiva:${pvm}:${v}`);
  const nyt = vuosi(pvm);
  const vaarat = sekoita([-13, -7, -4, 3, 6, 11, 17], r).map((k) => v + k).filter((x) => x < nyt && x !== v).slice(0, 3).map(String);
  if (vaarat.length < 3) return { ok: false, virhe: "Harhautusvuosia ei saatu muodostettua" };
  const asettelu = asettele(String(v), vaarat, r);
  return {
    ok: true, oikeaArvo: String(v),
    lahteet: lahteiksi(d.lahteet, haettu, `${d.tapahtui}T12:00:00Z`, d.selitys, String(v)),
    sisalto: kysymys(nro, {
      aihe: `Vuosipäivä ${pvmFi(d.tapahtui)}`, juonto: `Tänään ${nyt - v} vuotta sitten`,
      kysymys: d.kysymys, ...asettelu, selitys: d.selitys, lahde: d.lahteet[0],
    }),
  };
}

/** Muodostaa kysymyksen datasta. pvm = painoksen päivä, haettu = datan hakuaika (jäljitettävyys). */
export function muodostaKysymys(d: OhjelmaData, pvm: string, nro: Nro, haettu: string): Ohjelmallinen {
  switch (d.tyyppi) {
    case "saa": return saa(d, pvm, nro, haettu);
    case "syntymapaiva": return syntymapaiva(d, pvm, nro, haettu);
    case "tulos": return tulos(d, pvm, nro, haettu);
    case "vuosipaiva": return vuosipaiva(d, pvm, nro, haettu);
  }
}

/** Erillinen tarkistus: laskee oikean vastauksen uudelleen datasta ja ajaa kysymyksen yleiset tarkistukset.
 *  Tarkistaja ei luota generaattorin tulokseen: se vertaa tallennettua kysymystä datasta laskettuun. */
export function tarkistaOhjelmallinen(d: OhjelmaData, pvm: string, k: KysymysSisalto, haettu: string): Havainto[] {
  const h: Havainto[] = [...kysymyksenVirheet(k)];
  const uusi = muodostaKysymys(d, pvm, k.nro, haettu);
  const virhe = (teksti: string) => h.push({ taso: "virhe", koodi: "ohjelmallinen", teksti: `Kysymys ${k.nro}: ${teksti}` });
  if (!uusi.ok) { virhe(uusi.virhe); return h; }
  const vv = k.vaihtoehdot ?? [];
  if (k.oikea == null || vv[k.oikea] !== uusi.oikeaArvo) virhe(`merkitty oikea vastaus ei vastaa datasta laskettua (${uusi.oikeaArvo})`);
  if (vv.filter((x) => x === uusi.oikeaArvo).length !== 1) virhe("oikea vastaus ei ole vaihtoehdoissa täsmälleen kerran");
  if (new Set(vv).size !== vv.length) virhe("vaihtoehdoissa on kaksoiskappale");
  if (!k.lahde_url) virhe("lähdelinkki puuttuu");
  return h;
}
