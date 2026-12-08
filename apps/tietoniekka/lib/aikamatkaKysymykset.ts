// AIKAMATKAN KYSYMYSPOHJAT vuosikorteista (puhdas moduuli: ei kantaa, testattavissa skriptillä). Kortit haetaan
// lib/aikamatkaKortit.ts:ssä. Pohjat ja reiluussäännöt: Coworkin brief 7.12.2026 (laaduntarkastuksen jälkeen).
//
//   A  "Mikä näistä tapahtui vuonna X?"       oikea + 3 harhautinta 3–8 vuoden päästä, sama suomi/maailma, mieluiten eri
//                                             kategoria (viereiset vuodet tulkintariidan vuoksi pois)
//   B  "Kumpi tapahtui vuonna X aiemmin?"      kaksi vuoden X korttia, kuukausissa vähintään 3 kuukauden ero
//   C  "Mikä näistä EI tapahtunut vuonna X?"   kolme vuoden X korttia + yksi 3–8 vuoden päästä (kerran pelissä)
//   D  "<tapahtuma> – minä vuonna?"            vuosikymmenpeli: oikea vuosi + 3 vuotta ±1–4 vuoden sisältä
// Reiluus ja sävy:
//   - Arvonta siemenellinen (vuosi): sama vuosi antaa aina saman pelin, jaettu linkki kaverille saman kierroksen.
//   - Tunnettuus noin 5 × 1, 4 × 2, enintään 1 × 3; helpoimmat alkuun, vaikein viimeisenä. Vanhoilla vuosilla
//     (8–10 korttia) sallitaan 2 × 3, jos peli jäisi muuten alle 6 kysymyksen. Merkkipäiväkortit
//     ("täytti 70 vuotta") lasketaan vaikeimmiksi (laskettavissa syntymävuodesta).
//   - Suomi/maailma noin 60/40, jos kortteja riittää. Politiikka enintään 2 kysymystä pelissä.
//   - Raskas kortti (onnettomuus, sota, sodan alku/loppu, Pearl Harbor, Hiroshima, Tšernobyl, syyskuun 11.) enintään
//     kerran pelissä, ei koskaan ensimmäisenä, ei harhauttimena eikä B/C-kysymyksen osana. Jakokuvassa ei näy kysymyksiä.
//   - Sama aihe ja sama henkilö enintään kerran pelissä (myös harhauttimissa): avaimet erisnimistä ja aihesanoista
//     (korona, Euroviisut). Paikannimet eivät ole avaimia (kaksi eri olympiakultaa Berliinissä ovat eri aiheita).
import type { GameQuestion } from "@/app/(tn20)/peli/GameClient";
import { vuosikymmen } from "@/lib/aikamatka";

export type Vuosikortti = {
  id: string;
  nimi: string;
  vuosi: number;
  kk: number | null;
  tunnettuus: 1 | 2 | 3;
  suomi: boolean;
  /** Muut tagit (kategoria, onnettomuus, sota), ilman vuosikortti-, aikamatka- ja suomi/maailma-tageja. */
  tagit: string[];
};

/** Pienin korttimäärä ja kysymysmäärä: lyhyempi peli (6–9 kysymystä), jos vuodelle ei riitä kortteja. Enintään 10. */
export const VUOSI_MIN_KORTTEJA = 6;
export const MIN_KYSYMYKSIA = 6;
export const KYSYMYKSIA = 10;

const KATEGORIAT = ["politiikka", "arki", "talous", "urheilu", "kulttuuri", "media", "tv", "musiikki", "elokuvat", "teknologia", "tiede", "avaruus", "puolustus", "kuninkaalliset", "uskonto", "peli", "luonto", "historia", "onnettomuus", "sota", "viihde"];
const kategoria = (k: Vuosikortti) => k.tagit.find((t) => KATEGORIAT.includes(t)) ?? null;
const politiikkaa = (k: Vuosikortti) => k.tagit.includes("politiikka");

/** Raskas aihe: onnettomuudet, sodat ja sotien alku/loppu sekä neljä isoa tapahtumaa (Heikki 7.12.2026). */
const RASKAS = /\b\p{L}*(sota|sodan) (alkoi|päättyi|käytiin)|sodan |sodan$|pearl harbor|hiroshima|nagasaki|tšernobyl|syyskuun 11|hyökkä/iu;
export const raskas = (k: Vuosikortti) => k.tagit.includes("onnettomuus") || k.tagit.includes("sota") || RASKAS.test(k.nimi);

/** Merkkipäiväkortti lasketaan vaikeimmaksi. */
const MERKKIPAIVA = /täytti (\d+|sata) vuotta|\d+-vuotisjuhl|kuluneeksi sata vuotta/i;
const vaikeus = (k: Vuosikortti): 1 | 2 | 3 => (MERKKIPAIVA.test(k.nimi) ? 3 : k.tunnettuus);

/** Aihe- ja henkilöavaimet: erisnimet pienellä ja aihesanat (#korona). Yleiset alkusanat, maat ja paikat eivät ole
 *  avaimia. Kaksi erisnimeä ovat sama, jos yhteinen alku on vähintään max(4, lyhyemmän pituus − 3) kirjainta: taivutus
 *  ei haittaa (Kekkonen/Kekkosen, Gorbatšov/Gorbatšovin), mutta yhdyssanat erottuvat (Kultahattu/Kultakuume). */
const EI_AVAIN = new Set([
  "suome", "suomi", "yhdys", "neuvo", "venäj", "ruots", "helsi", "euroo", "ensim", "toine", "itsen", "valti", "maail", "presi",
  "uusi", "uuden", "suure", "pohjo", "etelä", "länsi", "saksa", "ranks", "japan", "kiina", "britt", "iso-b",
  "berli", "mosko", "parii", "lonto", "tukho", "rooma", "ateen", "tokio", "pekin", "tampe", "turku", "turun", "oulun", "espoo",
  "lahde", "jyväs", "kuopi", "porin", "vaasa", "lapin", "ahven", "karja", "afrik", "aasia", "ameri", "kalif", "flori", "texas",
]);
const AIHESANAT: Array<[RegExp, string]> = [[/korona|covid/i, "#korona"], [/euroviis/i, "#euroviisut"], [/paikallisradio/i, "#paikallisradio"]];
function avaimet(k: Vuosikortti): string[] {
  const a = new Set<string>();
  for (const [re, av] of AIHESANAT) if (re.test(k.nimi)) a.add(av);
  for (const sana of k.nimi.match(/\p{Lu}[\p{L}-]+/gu) ?? []) {
    const s = sana.toLowerCase();
    if (s.length >= 4 && !EI_AVAIN.has(s.slice(0, 5))) a.add(s);
  }
  return [...a];
}
function samaAvain(x: string, y: string) {
  if (x.startsWith("#") || y.startsWith("#")) return x === y;
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  return i >= Math.max(4, Math.min(x.length, y.length) - 3);
}

/** Nimessä vuosiluku paljastaisi vastauksen: ei monivalinnan aiheeksi eikä harhauttimeksi. Neljä numeroa ("Euro 2000")
 *  tai kortin oman vuoden kaksi viimeistä numeroa erillisenä lukuna ("Windows 95"). */
const vuosiNimessa = (k: Vuosikortti) =>
  /\b(1[89]|20)\d\d\b/.test(k.nimi) || new RegExp(`(^|[^\\d,.])${String(k.vuosi).slice(2)}($|[^\\d,.])`).test(k.nimi);

/* ── Siemenellinen satunnaisuus (mulberry32) ── */
function arpoja(siemen: number) {
  let s = siemen >>> 0;
  const r = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const sekoita = <T,>(a: T[]): T[] => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  return { r, sekoita };
}

const KUUSSA = ["tammikuussa", "helmikuussa", "maaliskuussa", "huhtikuussa", "toukokuussa", "kesäkuussa", "heinäkuussa", "elokuussa", "syyskuussa", "lokakuussa", "marraskuussa", "joulukuussa"];
/** "Estonia upposi syyskuussa 1994." */
const ajankohta = (k: Vuosikortti) => `${k.nimi} ${k.kk ? `${KUUSSA[k.kk - 1]} ` : "vuonna "}${k.vuosi}.`;

/** Pelin varaukset: sama aihe/henkilö, raskas aihe ja politiikka. Koskee kysymyksiä ja harhauttimia. */
function varaaja() {
  const avainVarattu: string[] = [];
  const idt = new Set<string>();
  let raskaita = 0, politiikkaa_ = 0;
  return {
    idt,
    /** Kelpaako kortti peliin. kysymys = kortti on kysymyksen aihe (raskas/politiikka-rajat koskevat vain kysymyksiä;
     *  harhauttimeksi raskas ei kelpaa koskaan). */
    sopii(k: Vuosikortti, rooli: "kysymys" | "muu") {
      if (idt.has(k.id) || avaimet(k).some((a) => avainVarattu.some((b) => samaAvain(a, b)))) return false;
      if (raskas(k)) return rooli === "kysymys" && raskaita < 1;
      if (politiikkaa(k) && rooli === "kysymys") return politiikkaa_ < 2;
      return true;
    },
    varaa(k: Vuosikortti, rooli: "kysymys" | "muu") {
      idt.add(k.id);
      avainVarattu.push(...avaimet(k));
      if (rooli === "kysymys") { if (raskas(k)) raskaita++; if (politiikkaa(k)) politiikkaa_++; }
    },
  };
}
type Varaaja = ReturnType<typeof varaaja>;

/** Valitsee kysymyskortit: tunnettuus 5/4/1, suomi/maailma 60/40, varaajan rajat. Jakauma joustaa, jos ei riitä. */
function valitseAiheet(ehdokkaat: Vuosikortti[], n: number, sekoita: <T>(a: T[]) => T[], v: Varaaja): Vuosikortti[] {
  const jarj = sekoita(ehdokkaat).sort((a, b) => vaikeus(a) - vaikeus(b));
  const valitut: Vuosikortti[] = [];
  const kiintio = { 1: Math.round(n * 0.5), 2: n - Math.round(n * 0.5) - 1, 3: 1 } as const;
  const suomiTavoite = Math.round(n * 0.6);
  const maara = (t: number) => valitut.filter((x) => vaikeus(x) === t).length;
  const lisaa = (k: Vuosikortti) => { valitut.push(k); v.varaa(k, "kysymys"); };
  /* Kierros 1: kaikki kiintiöt; 2: ilman suomi/maailma-jakaumaa; 3: tunnettuus 1–2 vapaasti (t3 silti enintään 1);
     4: vain jos peli jäisi alle MIN_KYSYMYKSIA, toinen tunnettuus 3 -kortti. */
  for (const kierros of [1, 2, 3, 4]) {
    if (kierros === 4 && valitut.length >= MIN_KYSYMYKSIA) break;
    for (const k of jarj) {
      if (valitut.length >= n) break;
      if (valitut.includes(k) || !v.sopii(k, "kysymys")) continue;
      const t = vaikeus(k);
      if (t === 3 ? maara(3) >= (kierros === 4 ? 2 : 1) : kierros < 3 && maara(t) >= kiintio[t]) continue;
      if (kierros === 1) {
        const suomia = valitut.filter((x) => x.suomi).length;
        if (k.suomi ? suomia >= suomiTavoite : valitut.length - suomia >= n - suomiTavoite) continue;
      }
      lisaa(k);
    }
  }
  return valitut;
}

/** Järjestää kysymykset: perusmonivalinnat vaikeusjärjestyksessä (helpot alkuun), erikoiskysymykset (Kumpi aiemmin?,
 *  EI tapahtunut) paikoille 3, 6, 8 ja 9, jotta samanlaiset eivät tule peräkkäin. 1. kysymys tunnettuus 1 eikä raskas;
 *  vaikein (tunnettuus 3) viimeisenä. */
function jarjesta<T extends { paa: Vuosikortti; q: GameQuestion }>(kysymykset: T[], sekoita: <U>(a: U[]) => U[]): T[] {
  const erikoinen = (x: T) => x.q.options.length < 4 || x.q.question.includes(" EI ");
  const perus = sekoita(kysymykset.filter((x) => !erikoinen(x))).sort((a, b) => vaikeus(a.paa) - vaikeus(b.paa));
  const erikoiset = sekoita(kysymykset.filter(erikoinen));
  const ekaI = perus.findIndex((x) => vaikeus(x.paa) === 1 && !raskas(x.paa));
  if (ekaI > 0) perus.unshift(...perus.splice(ekaI, 1));
  if (perus.length && raskas(perus[0].paa)) {
    const j = perus.findIndex((x) => !raskas(x.paa));
    if (j > 0) perus.unshift(...perus.splice(j, 1));
  }
  const vaikeimmat: T[] = [];
  while (perus.length > 1 && vaikeus(perus[perus.length - 1].paa) === 3) vaikeimmat.unshift(perus.pop()!);
  const s = perus.slice();
  for (const [n, paikka] of [2, 5, 7, 8].entries()) if (erikoiset[n]) s.splice(Math.min(paikka, s.length), 0, erikoiset[n]);
  s.push(...erikoiset.slice(4));
  s.push(...vaikeimmat);
  return s;
}

type Luonnos = { paa: Vuosikortti; q: GameQuestion };

/** Vuoden peli: enintään 10 kysymystä pohjista A, B ja C. null = vuodelle ei riitä kortteja. */
export function vuodenKysymykset(kaikki: Vuosikortti[], vuosi: number): GameQuestion[] | null {
  const oma = kaikki.filter((k) => k.vuosi === vuosi);
  if (oma.length < VUOSI_MIN_KORTTEJA) return null;
  const { sekoita, r } = arpoja(vuosi * 7919 + 17);
  const v = varaaja();
  const nimet = new Set(oma.map((k) => k.nimi.toLowerCase()));

  /* Harhauttimet: 3–8 vuoden päästä, tunnettuus 1–2, ei raskaita, ei samannimisiä kuin vuoden X kortit. */
  const harhaPooli = sekoita(
    kaikki.filter((k) => {
      const ero = Math.abs(k.vuosi - vuosi);
      return ero >= 3 && ero <= 8 && vaikeus(k) <= 2 && !raskas(k) && !vuosiNimessa(k) && !nimet.has(k.nimi.toLowerCase());
    }),
  );
  /** Sama suomi/maailma-puoli kuin oikealla, mieluiten eri kategoria kuin oikealla ja muilla harhauttimilla. */
  const harhautin = (suomi: boolean, valtettavat: Array<string | null>) => {
    const ok = (h: Vuosikortti) => v.sopii(h, "muu");
    const k =
      harhaPooli.find((h) => h.suomi === suomi && ok(h) && !valtettavat.includes(kategoria(h))) ??
      harhaPooli.find((h) => h.suomi === suomi && ok(h)) ??
      harhaPooli.find(ok);
    if (k) v.varaa(k, "muu");
    return k ?? null;
  };

  /* C kerran, jos omia kortteja on yli tarpeen. */
  const cMaara = oma.length - KYSYMYKSIA >= 3 ? 1 : 0;
  const aiheet = valitseAiheet(oma.filter((k) => !vuosiNimessa(k)), KYSYMYKSIA, sekoita, v);
  const vapaat = () => sekoita(oma.filter((k) => vaikeus(k) <= 2 && v.sopii(k, "muu")));

  const luonnokset: Luonnos[] = [];
  let bMaara = 0;
  for (const k of aiheet) {
    /* B: pari vapaista korteista, ≥ 3 kk ero, molemmat tunnettuus ≤ 2, ei raskaita. */
    if (bMaara < 2 && k.kk && !raskas(k) && vaikeus(k) <= 2 && luonnokset.length >= 1) {
      const pari = vapaat().find((p) => p.kk && Math.abs(p.kk - k.kk!) >= 3);
      if (pari) {
        v.varaa(pari, "muu");
        bMaara++;
        const [eka, toka] = k.kk! < pari.kk! ? [k, pari] : [pari, k];
        const vaihtoehdot = r() < 0.5 ? [eka.nimi, toka.nimi] : [toka.nimi, eka.nimi];
        luonnokset.push({
          paa: k,
          q: {
            id: `am-${vuosi}-b-${k.id.slice(0, 8)}`,
            question: `Kumpi tapahtui vuonna ${vuosi} aiemmin?`,
            options: vaihtoehdot,
            correct: eka.nimi,
            fact: `${ajankohta(eka)} ${ajankohta(toka)}`,
          },
        });
        continue;
      }
    }
    /* A: oikea + 3 harhautinta. */
    const harhat: Vuosikortti[] = [];
    for (let i = 0; i < 3; i++) {
      const h = harhautin(k.suomi, [kategoria(k), ...harhat.map(kategoria)]);
      if (h) harhat.push(h);
    }
    if (harhat.length < 3) continue;
    const vaihtoehdot = sekoita([k, ...harhat]);
    luonnokset.push({
      paa: k,
      q: {
        id: `am-${vuosi}-a-${k.id.slice(0, 8)}`,
        question: `Mikä näistä tapahtui vuonna ${vuosi}?`,
        options: vaihtoehdot.map((x) => x.nimi),
        correct: k.nimi,
        fact: `${ajankohta(k)} Muut: ${harhat.slice().sort((a, b) => a.vuosi - b.vuosi).map((h) => `${h.nimi} (${h.vuosi})`).join(", ")}.`,
      },
    });
  }

  /* C: "EI tapahtunut" korvaa yhden A-kysymyksen keskeltä, jos vapaita omia kortteja on kaksi lisää. */
  const lisat = vapaat();
  if (cMaara && lisat.length >= 2) {
    const i = luonnokset.findIndex((l, x) => x >= 3 && l.q.question.startsWith("Mikä näistä tapahtui") && !raskas(l.paa) && vaikeus(l.paa) <= 2);
    const paa = i >= 0 ? luonnokset[i].paa : null;
    const vaara = paa ? harhautin(paa.suomi, [kategoria(paa)]) : null;
    if (paa && vaara) {
      v.varaa(lisat[0], "muu");
      v.varaa(lisat[1], "muu");
      const oikeat = [paa, lisat[0], lisat[1]];
      luonnokset[i] = {
        paa,
        q: {
          id: `am-${vuosi}-c-${paa.id.slice(0, 8)}`,
          question: `Mikä näistä EI tapahtunut vuonna ${vuosi}?`,
          options: sekoita([...oikeat, vaara]).map((x) => x.nimi),
          correct: vaara.nimi,
          fact: `${vaara.nimi} ${vaara.vuosi < vuosi ? "jo" : "vasta"} vuonna ${vaara.vuosi}.`,
        },
      };
    }
  }

  const valmiit = jarjesta(luonnokset, sekoita).map((l) => l.q);
  return valmiit.length >= MIN_KYSYMYKSIA ? valmiit : null;
}

/** Vuosikymmenen peli: "<tapahtuma> – minä vuonna?", enintään 2 kysymystä per vuosi; vaihtoehdot oikea vuosi + 3 vuotta
 *  ±1–4 vuoden sisältä (ensimmäisen ja viimeisen korttivuoden välillä). */
export function vuosikymmenenKysymykset(kaikki: Vuosikortti[], alku: number): GameQuestion[] | null {
  const kortit = kaikki.filter((k) => vuosikymmen(k.vuosi) === alku && !vuosiNimessa(k));
  const vuodet = [...new Set(kortit.map((k) => k.vuosi))].sort((a, b) => a - b);
  if (vuodet.length < 4) return null;
  const ala = Math.min(...kaikki.map((k) => k.vuosi)), yla = Math.max(...kaikki.map((k) => k.vuosi));
  const { sekoita } = arpoja(alku * 104729 + 3);
  const v = varaaja();
  const valitut = valitseAiheet(kortit, KYSYMYKSIA * 3, sekoita, v); // suuri n: kaikki kelvolliset rajojen mukaan
  const laskuri = new Map<number, number>();
  const aiheet: Vuosikortti[] = [];
  /* Tasainen jakauma: enintään 2 per vuosi; tunnettuus 5/4/1 kuten vuoden pelissä. */
  const kiintio = { 1: 5, 2: 4, 3: 1 } as const;
  for (const kierros of [1, 2]) {
    for (const k of valitut) {
      if (aiheet.length >= KYSYMYKSIA) break;
      if (aiheet.includes(k) || (laskuri.get(k.vuosi) ?? 0) >= 2) continue;
      const t = vaikeus(k);
      if (t === 3 ? aiheet.some((x) => vaikeus(x) === 3) : kierros === 1 && aiheet.filter((x) => vaikeus(x) === t).length >= kiintio[t]) continue;
      laskuri.set(k.vuosi, (laskuri.get(k.vuosi) ?? 0) + 1);
      aiheet.push(k);
    }
  }
  const luonnokset: Luonnos[] = aiheet.map((k) => {
    const lahella = [-4, -3, -2, -1, 1, 2, 3, 4].map((d) => k.vuosi + d).filter((y) => y >= ala && y <= yla);
    const valinta = sekoita(lahella).slice(0, 3);
    return {
      paa: k,
      q: {
        id: `am-${alku}s-d-${k.id.slice(0, 8)}`,
        question: `${k.nimi} – minä vuonna?`,
        options: [k.vuosi, ...valinta].sort((a, b) => a - b).map(String),
        correct: String(k.vuosi),
        fact: ajankohta(k),
      },
    };
  });
  const valmiit = jarjesta(luonnokset, sekoita).map((l) => l.q);
  return valmiit.length >= MIN_KYSYMYKSIA ? valmiit : null;
}
