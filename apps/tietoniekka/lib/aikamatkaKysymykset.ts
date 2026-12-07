// AIKAMATKAN KYSYMYSPOHJAT vuosikorteista (puhdas moduuli: ei kantaa, testattavissa skriptillä). Kortit haetaan
// lib/aikamatkaKortit.ts:ssä. Pohjat ja reiluussäännöt: ks. lib/aikamatkaKortit.ts:n otsake.
import type { GameQuestion } from "@/app/(tn20)/peli/GameClient";
import { vuosikymmen } from "@/lib/aikamatka";

export type Vuosikortti = {
  id: string;
  nimi: string;
  vuosi: number;
  kk: number | null;
  tunnettuus: 1 | 2 | 3;
  suomi: boolean;
  onnettomuus: boolean;
};

/** Nimessä vuosiluku paljastaisi vastauksen: ei monivalinnan aiheeksi eikä harhauttimeksi. Neljä numeroa ("Euro 2000")
 *  tai kortin oman vuoden kaksi viimeistä numeroa erillisenä lukuna ("Windows 95"). */
const vuosiNimessa = (k: Vuosikortti) =>
  /\b(1[89]|20)\d\d\b/.test(k.nimi) || new RegExp(`(^|[^\\d,.])${String(k.vuosi).slice(2)}($|[^\\d,.])`).test(k.nimi);

/** Pienin korttimäärä, jolla vuosi on pelattava (10 kysymyksen peliin tarvitaan 10 omaa korttia). */
/** Pienin korttimäärä ja kysymysmäärä (7.12.2026: vanhoilla vuosilla 1917–1968 on 5–9 korttia, joten peli on silloin
 *  lyhyempi, 6–9 kysymystä). Enimmäismäärä 10. */
export const VUOSI_MIN_KORTTEJA = 6;
export const MIN_KYSYMYKSIA = 6;
export const KYSYMYKSIA = 10;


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

/** Valitsee kysymyskortit: 60/40 suomi/maailma, tunnettuus 3 ja onnettomuus enintään kerran. */
function valitseAiheet(ehdokkaat: Vuosikortti[], n: number, sekoita: <T>(a: T[]) => T[]): Vuosikortti[] {
  const jarj = sekoita(ehdokkaat).sort((a, b) => a.tunnettuus - b.tunnettuus); // tunnetut ensin, tasan arvottu
  const valitut: Vuosikortti[] = [];
  const suomiTavoite = Math.round(n * 0.6);
  let t3 = 0, onn = 0;
  const sopii = (k: Vuosikortti) => (k.tunnettuus < 3 || t3 < 1) && (!k.onnettomuus || onn < 1);
  const lisaa = (k: Vuosikortti) => { valitut.push(k); if (k.tunnettuus === 3) t3++; if (k.onnettomuus) onn++; };
  for (const k of jarj) {
    if (valitut.length >= n) break;
    const suomia = valitut.filter((v) => v.suomi).length;
    const maailmoja = valitut.length - suomia;
    if (k.suomi ? suomia >= suomiTavoite : maailmoja >= n - suomiTavoite) continue;
    if (sopii(k)) lisaa(k);
  }
  for (const k of jarj) if (valitut.length < n && !valitut.includes(k) && sopii(k)) lisaa(k); // jakauma ei täyttynyt
  return valitut;
}

/** Järjestää kysymykset. Perusmonivalinnat (4 vaihtoehtoa, "tapahtui" / vuosikymmenpelin "minä vuonna") ja
 *  erikoiskysymykset (Kumpi aiemmin?, EI tapahtunut) erikseen: erikoiset paikoille 3, 6, 8 ja 9, jolloin alku on
 *  helppo ja samanlaiset eivät tule peräkkäin. 1. kysymys tunnettuus 1 eikä onnettomuus; tunnettuus 3 ei kolmen
 *  ensimmäisen joukossa; onnettomuus ei viimeisenä. */
function jarjesta<T extends { paa: Vuosikortti; q: GameQuestion }>(kysymykset: T[], sekoita: <U>(a: U[]) => U[]): T[] {
  const erikoinen = (x: T) => x.q.options.length < 4 || x.q.question.includes(" EI ");
  const perus = sekoita(kysymykset.filter((x) => !erikoinen(x)));
  const erikoiset = sekoita(kysymykset.filter(erikoinen));
  const ekaI = perus.findIndex((x) => x.paa.tunnettuus === 1 && !x.paa.onnettomuus);
  if (ekaI > 0) perus.unshift(...perus.splice(ekaI, 1));
  for (let i = 1; i < Math.min(3, perus.length); i++) {
    if (perus[i].paa.tunnettuus === 3) {
      const j = perus.findIndex((x, k) => k >= 3 && x.paa.tunnettuus !== 3);
      if (j > 0) [perus[i], perus[j]] = [perus[j], perus[i]];
    }
  }
  const s = perus.slice();
  for (const [n, paikka] of [2, 5, 7, 8].entries()) if (erikoiset[n]) s.splice(Math.min(paikka, s.length), 0, erikoiset[n]);
  s.push(...erikoiset.slice(4));
  const viim = s.length - 1;
  if (viim > 1 && s[viim].paa.onnettomuus) [s[viim], s[viim - 1]] = [s[viim - 1], s[viim]];
  return s;
}

type Luonnos = { paa: Vuosikortti; q: GameQuestion };

/** Vuoden peli: enintään 10 kysymystä pohjista A, B ja C. null = vuodelle ei riitä kortteja. */
export function vuodenKysymykset(kaikki: Vuosikortti[], vuosi: number): GameQuestion[] | null {
  const oma = kaikki.filter((k) => k.vuosi === vuosi);
  if (oma.length < VUOSI_MIN_KORTTEJA) return null;
  const { sekoita, r } = arpoja(vuosi * 7919 + 17);
  const nimet = new Set(oma.map((k) => k.nimi.toLowerCase()));

  /* Harhauttimet: lähivuodet, tunnettuus 1–2, ei onnettomuuksia, ei samannimisiä kuin vuoden X kortit. */
  const harhaPooli = sekoita(
    kaikki.filter((k) => {
      const ero = Math.abs(k.vuosi - vuosi);
      return ero >= 2 && ero <= 6 && k.tunnettuus <= 2 && !k.onnettomuus && !vuosiNimessa(k) && !nimet.has(k.nimi.toLowerCase());
    }),
  );
  const kaytetyt = new Set<string>();
  const harhautin = (suomi: boolean) => {
    const k = harhaPooli.find((h) => !kaytetyt.has(h.id) && h.suomi === suomi) ?? harhaPooli.find((h) => !kaytetyt.has(h.id));
    if (k) kaytetyt.add(k.id);
    return k ?? null;
  };

  /* Kysymysten määrä ja tyypit: B kahdesti, jos kuukausipareja on; C kerran, jos omia kortteja on yli tarpeen. */
  const ylimaarainen = oma.length - KYSYMYKSIA;
  const cMaara = ylimaarainen >= 3 ? 1 : 0;
  const aiheet = valitseAiheet(oma.filter((k) => !vuosiNimessa(k)), KYSYMYKSIA, sekoita);
  aiheet.forEach((k) => kaytetyt.add(k.id));
  const vapaat = sekoita(oma.filter((k) => !kaytetyt.has(k.id) && !k.onnettomuus));

  const luonnokset: Luonnos[] = [];
  let bMaara = 0;
  for (const k of aiheet) {
    /* B: pari vapaista korteista, ≥ 3 kk ero, molemmat tunnettuus ≤ 2. */
    if (bMaara < 2 && k.kk && !k.onnettomuus && k.tunnettuus <= 2 && luonnokset.length >= 1) {
      const pari = vapaat.find((v) => v.kk && Math.abs(v.kk - k.kk!) >= 3 && v.tunnettuus <= 2);
      if (pari) {
        vapaat.splice(vapaat.indexOf(pari), 1);
        kaytetyt.add(pari.id);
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
    /* A: oikea + 3 harhautinta (sama suomi/maailma-puoli kuin oikea, jos löytyy). */
    const harhat = [harhautin(k.suomi), harhautin(!k.suomi), harhautin(k.suomi)].filter((h): h is Vuosikortti => !!h);
    if (harhat.length < 3) continue;
    const vaihtoehdot = sekoita([k, ...harhat]);
    luonnokset.push({
      paa: k,
      q: {
        id: `am-${vuosi}-a-${k.id.slice(0, 8)}`,
        question: `Mikä näistä tapahtui vuonna ${vuosi}?`,
        options: vaihtoehdot.map((v) => v.nimi),
        correct: k.nimi,
        fact: `${ajankohta(k)} Muut: ${harhat.slice().sort((a, b) => a.vuosi - b.vuosi).map((h) => `${h.nimi} (${h.vuosi})`).join(", ")}.`,
      },
    });
  }

  /* C: "EI tapahtunut" korvaa yhden A-kysymyksen keskeltä, jos vapaita omia kortteja on kaksi lisää. */
  if (cMaara && vapaat.length >= 2) {
    const i = luonnokset.findIndex((l, x) => x >= 3 && l.q.question.startsWith("Mikä näistä tapahtui") && !l.paa.onnettomuus);
    const vaara = harhautin(true) ?? harhautin(false);
    if (i >= 0 && vaara) {
      const paa = luonnokset[i].paa;
      const oikeat = [paa, vapaat[0], vapaat[1]];
      luonnokset[i] = {
        paa,
        q: {
          id: `am-${vuosi}-c-${paa.id.slice(0, 8)}`,
          question: `Mikä näistä EI tapahtunut vuonna ${vuosi}?`,
          options: sekoita([...oikeat, vaara]).map((v) => v.nimi),
          correct: vaara.nimi,
          fact: `${vaara.nimi} ${vaara.vuosi < vuosi ? "jo" : "vasta"} vuonna ${vaara.vuosi}.`,
        },
      };
    }
  }

  const valmiit = jarjesta(luonnokset, sekoita).map((l) => l.q);
  return valmiit.length >= MIN_KYSYMYKSIA ? valmiit : null;
}

/** Vuosikymmenen peli: "<tapahtuma> – minä vuonna?", enintään 2 kysymystä per vuosi, 4 vuotta vaihtoehtoina. */
export function vuosikymmenenKysymykset(kaikki: Vuosikortti[], alku: number): GameQuestion[] | null {
  const kortit = kaikki.filter((k) => vuosikymmen(k.vuosi) === alku && k.tunnettuus <= 2 && !vuosiNimessa(k));
  const vuodet = [...new Set(kortit.map((k) => k.vuosi))].sort((a, b) => a - b);
  if (vuodet.length < 4) return null;
  const { sekoita } = arpoja(alku * 104729 + 3);
  const jarj = sekoita(kortit).sort((a, b) => a.tunnettuus - b.tunnettuus);
  const laskuri = new Map<number, number>();
  const aiheet: Vuosikortti[] = [];
  let onn = 0;
  for (const k of jarj) {
    if (aiheet.length >= KYSYMYKSIA) break;
    if ((laskuri.get(k.vuosi) ?? 0) >= 2 || (k.onnettomuus && onn >= 1)) continue;
    laskuri.set(k.vuosi, (laskuri.get(k.vuosi) ?? 0) + 1);
    if (k.onnettomuus) onn++;
    aiheet.push(k);
  }
  const luonnokset: Luonnos[] = aiheet.map((k) => {
    /* Harhautinvuodet lähimmistä saman vuosikymmenen vuosista (kaikki vuosikymmenen vuodet kelpaavat). */
    const muut = sekoita(Array.from({ length: 10 }, (_, i) => alku + i).filter((y) => y !== k.vuosi))
      .sort((a, b) => Math.abs(a - k.vuosi) - Math.abs(b - k.vuosi))
      .slice(0, 5);
    const valinta = sekoita(muut).slice(0, 3);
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
