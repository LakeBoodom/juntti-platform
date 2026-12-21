// SANASOKKELO — ruudukoiden generaattori ja tarkistin (Älypelit 1.0, proto 1.4).
//
//   node scripts/run-ts.cjs scripts/alypelit-sokkelot.ts             täydentää sokkelot.ts:n tavoitemäärään
//                                                                    (vanhat säilyvät, uudet loppuun)
//   node scripts/run-ts.cjs scripts/alypelit-sokkelot.ts --tarkista  vain validoi olemassa olevan sokkelot.ts:n
//   node scripts/run-ts.cjs scripts/alypelit-sokkelot.ts --alusta    generoi kaiken alusta (muuttaa id:iden sisällön!)
//   node scripts/run-ts.cjs scripts/alypelit-sokkelot.ts --korvaa    generoi uudelleen vain tarkistuksesta hylätyt ruudukot
//                                                                    samoille paikoille (id ja taso säilyvät; käytä sanastomuutoksen jälkeen)
//   lisäksi --maara=90 (per taso, oletus 90; 40 → 90 18.12.2026)
//
// Sanasto (lib/alypelit/sisalto/sanasto.ts) määrää kelpoisuuden, ei tallennettu reitti. Kaatuu (exit 1) jos jokin
// tarkistus ei mene läpi. Generointi on siemenellä toistettava: sama sanasto + samat vanhat sokkelot → sama tulos.

import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SANAT, YHDYSSANAT, yhdyssana } from "../lib/alypelit/sisalto/sanasto";
import type { Sokkelo, SokkeloTaso } from "../lib/alypelit/tyypit";

const SARAKKEET = 4;
const MAX_PITUUS = 9;
const TIEDOSTO = join(__dirname, "..", "lib", "alypelit", "sisalto", "sokkelot.ts");

type Asetus = {
  rivit: number;
  /** Lyhimmän kelvollisen reitin vähimmäispituus (pareja). */
  minLyhin: number;
  /** Istutetun reitin pituusväli (pareja). */
  reitti: [number, number];
  /** Umpikujien (pääsee, mutta ei maaliin) sallittu väli. */
  umpikujat: [number, number];
  /** Todennäköisyys, että täyteruutuun valitaan houkutus (viereisen reittisanan jatko). */
  houkutus: number;
};

const ASETUKSET: Record<SokkeloTaso, Asetus> = {
  helppo: { rivit: 4, minLyhin: 5, reitti: [6, 8], umpikujat: [0, 3], houkutus: 0.2 },
  keskivaikea: { rivit: 5, minLyhin: 7, reitti: [8, 11], umpikujat: [2, 8], houkutus: 0.45 },
  vaikea: { rivit: 6, minLyhin: 9, reitti: [10, 13], umpikujat: [3, 12], houkutus: 0.55 },
};
const TASOT: SokkeloTaso[] = ["helppo", "keskivaikea", "vaikea"];

/* ───────── apurit ───────── */

function mulberry32(siemen: number) {
  let a = siemen >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hajautus = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};

const naapurit = (i: number, rivit: number): number[] => {
  const r = Math.floor(i / SARAKKEET);
  const c = i % SARAKKEET;
  const n: number[] = [];
  if (r > 0) n.push(i - SARAKKEET);
  if (r < rivit - 1) n.push(i + SARAKKEET);
  if (c > 0) n.push(i - 1);
  if (c < SARAKKEET - 1) n.push(i + 1);
  return n;
};

const JATKOT = new Map<string, string[]>();
const EDELTAJAT = new Map<string, string[]>();
for (const [a, b] of YHDYSSANAT) {
  JATKOT.set(a, [...(JATKOT.get(a) ?? []), b]);
  EDELTAJAT.set(b, [...(EDELTAJAT.get(b) ?? []), a]);
}
const KAIKKI_SANAT = [...SANAT].sort();

/* ───────── analyysi (yhteinen generoinnille ja tarkistukselle) ───────── */

type Analyysi = {
  lyhin: number; // pareja; -1 jos maali ei saavutettavissa
  ratkaisuja: number; // yksinkertaisten polkujen määrä lähdöstä maaliin (katto 100 000)
  umpikujat: number[];
};

function analysoi(sanat: string[], rivit: number, maali: number): Analyysi {
  const n = sanat.length;
  const reunat = (i: number) => naapurit(i, rivit).filter((j) => yhdyssana(sanat[i], sanat[j]));
  // lyhin (BFS; lyhin kävely on aina yksinkertainen polku)
  const et = new Array(n).fill(-1);
  et[0] = 0;
  const jono = [0];
  while (jono.length) {
    const u = jono.shift()!;
    for (const v of reunat(u)) if (et[v] < 0) (et[v] = et[u] + 1), jono.push(v);
  }
  // taaksepäin maalista
  const taakse = new Set<number>([maali]);
  const j2 = [maali];
  while (j2.length) {
    const v = j2.shift()!;
    for (const u of naapurit(v, rivit)) if (!taakse.has(u) && yhdyssana(sanat[u], sanat[v])) taakse.add(u), j2.push(u);
  }
  const umpikujat: number[] = [];
  for (let i = 1; i < n; i++) if (et[i] > 0 && !taakse.has(i)) umpikujat.push(i);
  // ratkaisujen määrä
  let ratkaisuja = 0;
  const kayty = new Array(n).fill(false);
  const dfs = (u: number) => {
    if (ratkaisuja >= 100000) return;
    if (u === maali) return void ratkaisuja++;
    kayty[u] = true;
    for (const v of reunat(u)) if (!kayty[v] && taakse.has(v)) dfs(v);
    kayty[u] = false;
  };
  dfs(0);
  return { lyhin: et[maali], ratkaisuja, umpikujat };
}

/** Palauttaa virheet (tyhjä = kunnossa). */
function tarkistaSokkelo(s: Sokkelo): { virheet: string[]; a: Analyysi | null } {
  const v: string[] = [];
  const as = ASETUKSET[s.taso];
  if (!as) return { virheet: [`tuntematon taso ${s.taso}`], a: null };
  if (s.rivit !== as.rivit) v.push(`rivit ${s.rivit} ≠ ${as.rivit}`);
  const n = s.rivit * SARAKKEET;
  if (s.sanat.length !== n) v.push(`sanoja ${s.sanat.length} ≠ ${n}`);
  if (new Set(s.sanat).size !== s.sanat.length) v.push("sama sana kahdesti");
  for (const w of s.sanat) {
    if (!SANAT.has(w)) v.push(`"${w}" ei ole sanastossa`);
    if (w.length > MAX_PITUUS) v.push(`"${w}" yli ${MAX_PITUUS} kirjainta`);
    if (!/^[a-zåäö]+$/.test(w)) v.push(`"${w}" sisältää muita kuin pieniä kirjaimia`);
  }
  if (!(s.maali > 0 && s.maali < n)) v.push(`maali ${s.maali} ruudukon ulkopuolella`);
  if (naapurit(0, s.rivit).includes(s.maali)) v.push("lähtö ja maali vierekkäin");
  if (s.taso === "helppo" && s.maali < SARAKKEET) v.push("helpossa maali lähdön rivillä");
  // ratkaisu
  const r = s.ratkaisu;
  if (r[0] !== 0 || r[r.length - 1] !== s.maali) v.push("ratkaisu ei ala 0:sta tai pääty maaliin");
  if (new Set(r).size !== r.length) v.push("ratkaisu käyttää ruutua kahdesti");
  for (let i = 1; i < r.length; i++) {
    if (!naapurit(r[i - 1], s.rivit).includes(r[i])) v.push(`ratkaisun askel ${r[i - 1]}→${r[i]} ei ole vierekkäinen`);
    else if (!yhdyssana(s.sanat[r[i - 1]], s.sanat[r[i]]))
      v.push(`ratkaisun pari ${s.sanat[r[i - 1]]}+${s.sanat[r[i]]} ei ole sanastossa`);
  }
  if (v.length) return { virheet: v, a: null };
  const a = analysoi(s.sanat, s.rivit, s.maali);
  if (a.lyhin < 0) v.push("maali ei saavutettavissa");
  else if (a.lyhin < as.minLyhin) v.push(`lyhin reitti ${a.lyhin} < ${as.minLyhin}`);
  if (a.umpikujat.length < as.umpikujat[0] || a.umpikujat.length > as.umpikujat[1])
    v.push(`umpikujia ${a.umpikujat.length}, sallittu ${as.umpikujat[0]}–${as.umpikujat[1]}`);
  return { virheet: v, a };
}

function tarkistaKokoelma(lista: Sokkelo[]): string[] {
  const v: string[] = [];
  const parit = new Map<string, string>();
  lista.forEach((s, i) => {
    const odotettu = `s-${String(i + 1).padStart(3, "0")}`;
    if (s.id !== odotettu) v.push(`${s.id}: id:n pitäisi olla ${odotettu} (järjestys)`);
    const avain = `${s.sanat[0]}→${s.sanat[s.maali]}`;
    if (parit.has(avain)) v.push(`${s.id}: sama lähtö→maali (${avain}) kuin ${parit.get(avain)}`);
    else parit.set(avain, s.id);
    for (const e of tarkistaSokkelo(s).virheet) v.push(`${s.id}: ${e}`);
  });
  return v;
}

function tarkistaSanasto(): string[] {
  const v: string[] = [];
  const nahty = new Set<string>();
  for (const [a, b] of YHDYSSANAT) {
    const k = `${a}+${b}`;
    if (nahty.has(k)) v.push(`sanasto: ${k} kahdesti`);
    nahty.add(k);
    for (const w of [a, b]) {
      if (!/^[a-zåäö]+$/.test(w)) v.push(`sanasto: "${w}" ei pienillä kirjaimilla`);
      if (w.length > MAX_PITUUS) v.push(`sanasto: "${w}" yli ${MAX_PITUUS} kirjainta`);
    }
    if (a === b) v.push(`sanasto: ${k} sama sana`);
    // Sama vokaali saumassa → yhdysmerkki (kirja-arvostelu), ei kelpaa yhteen kirjoitettuna.
    const loppu = a[a.length - 1];
    if ("aeiouyäö".includes(loppu) && b[0] === loppu) v.push(`sanasto: ${k} vaatisi yhdysmerkin`);
  }
  return v;
}

/* ───────── generointi ───────── */

/** Sama yhdyssana saa esiintyä ratkaisureitillä enintään näin monessa ruudukossa (vaihtelu). */
const PARIKATTO = 4;

function generoi(
  taso: SokkeloTaso,
  siemen: number,
  kaytto: Map<string, number>,
  parikaytto: Map<string, number>,
  varatut: Set<string>,
  katto = PARIKATTO,
): Sokkelo | null {
  const as = ASETUKSET[taso];
  const rnd = mulberry32(siemen);
  const n = as.rivit * SARAKKEET;
  const sekoita = <T,>(xs: T[], paino?: (x: T) => number) =>
    xs
      .map((x) => [x, rnd() + (paino ? paino(x) : 0)] as const)
      .sort((p, q) => p[1] - q[1])
      .map((p) => p[0]);
  const kulunut = (w: string) => (kaytto.get(w) ?? 0) * 0.6;

  for (let yritys = 0; yritys < 400; yritys++) {
    const L = as.reitti[0] + Math.floor(rnd() * (as.reitti[1] - as.reitti[0] + 1));
    // 1) yhteinen DFS: ruutupolku + sanaketju
    const solut = [0];
    const sanat: string[] = [];
    const kaytetyt = new Set<string>();
    let askelia = 0;
    const alut = sekoita(
      KAIKKI_SANAT.filter((w) => (JATKOT.get(w)?.length ?? 0) >= 2),
      kulunut,
    );
    const dfs = (): boolean => {
      if (++askelia > 20000) return false;
      if (solut.length === L + 1) {
        const m = solut[solut.length - 1];
        if (naapurit(0, as.rivit).includes(m)) return false;
        if (taso === "helppo" && m < SARAKKEET) return false;
        if (varatut.has(`${sanat[0]}→${sanat[sanat.length - 1]}`)) return false;
        return true;
      }
      const u = solut[solut.length - 1];
      const ehdokkaat = sekoita(naapurit(u, as.rivit).filter((x) => !solut.includes(x)));
      const ed = sanat[sanat.length - 1];
      const jatkot = sekoita(
        (JATKOT.get(ed) ?? []).filter((w) => !kaytetyt.has(w) && (parikaytto.get(`${ed}|${w}`) ?? 0) < katto),
        (w) => kulunut(w) + (parikaytto.get(`${ed}|${w}`) ?? 0) * 0.8,
      );
      for (const c of ehdokkaat)
        for (const w of jatkot.slice(0, 4)) {
          // Reitin sana ei saa yhdistyä aiempaan viereiseen reittisanaan (oikotie).
          const oikotie = naapurit(c, as.rivit).some((x) => {
            const k = solut.indexOf(x);
            return k >= 0 && k < solut.length - 1 && yhdyssana(sanat[k], w);
          });
          if (oikotie) continue;
          solut.push(c), sanat.push(w), kaytetyt.add(w);
          if (dfs()) return true;
          solut.pop(), sanat.pop(), kaytetyt.delete(w);
        }
      return false;
    };
    let loytyi = false;
    for (const alku of alut.slice(0, 12)) {
      sanat.length = 0;
      kaytetyt.clear();
      solut.length = 1;
      sanat.push(alku);
      kaytetyt.add(alku);
      askelia = 0;
      if (dfs()) {
        loytyi = true;
        break;
      }
    }
    if (!loytyi) continue;
    const maali = solut[solut.length - 1];

    // 2) täyteruudut
    const vapaat = [...Array(n).keys()].filter((i) => !solut.includes(i));
    for (let t = 0; t < 60; t++) {
      const ruudukko: string[] = new Array(n).fill("");
      solut.forEach((c, k) => (ruudukko[c] = sanat[k]));
      const kaytossa = new Set(sanat);
      let ok = true;
      for (const c of sekoita(vapaat)) {
        let w: string | undefined;
        if (rnd() < as.houkutus) {
          const lahteet = naapurit(c, as.rivit)
            .filter((x) => ruudukko[x] && x !== maali)
            .map((x) => ruudukko[x]);
          const houkut = sekoita(lahteet.flatMap((l) => JATKOT.get(l) ?? []).filter((x) => !kaytossa.has(x)), kulunut);
          w = houkut[0];
        }
        if (!w) {
          // Täytesana, joka ei liity yhteenkään jo asetettuun naapuriin (ei synnytä oikoteitä).
          const naap = naapurit(c, as.rivit)
            .map((x) => ruudukko[x])
            .filter(Boolean);
          w = sekoita(
            KAIKKI_SANAT.filter(
              (x) => !kaytossa.has(x) && naap.every((y) => !yhdyssana(y, x) && !yhdyssana(x, y)),
            ).slice(0, 400),
            kulunut,
          )[0];
        }
        if (!w) {
          ok = false;
          break;
        }
        ruudukko[c] = w;
        kaytossa.add(w);
      }
      if (!ok) continue;
      const s: Sokkelo = { id: "", taso, rivit: as.rivit, sanat: ruudukko, maali, ratkaisu: [...solut] };
      if (tarkistaSokkelo(s).virheet.length === 0) return s;
    }
  }
  return null;
}

/* ───────── raportti ───────── */

function raportoi(lista: Sokkelo[]) {
  for (const taso of TASOT) {
    const omat = lista.filter((s) => s.taso === taso);
    const an = omat.map((s) => analysoi(s.sanat, s.rivit, s.maali));
    const jakauma = new Map<number, number>();
    an.forEach((a) => jakauma.set(a.lyhin, (jakauma.get(a.lyhin) ?? 0) + 1));
    const rat = an.map((a) => a.ratkaisuja).sort((x, y) => x - y);
    const ump = an.map((a) => a.umpikujat.length).sort((x, y) => x - y);
    const med = (xs: number[]) => xs[Math.floor(xs.length / 2)] ?? 0;
    console.log(`\n${taso}: ${omat.length} ruudukkoa (${ASETUKSET[taso].rivit}×${SARAKKEET})`);
    console.log(
      `  lyhin reitti (pareja): ${[...jakauma.entries()]
        .sort((x, y) => x[0] - y[0])
        .map(([k, v]) => `${k}:${v}`)
        .join("  ")}`,
    );
    console.log(`  ratkaisuja: min ${rat[0]} · mediaani ${med(rat)} · max ${rat[rat.length - 1]}`);
    console.log(`  umpikujat: min ${ump[0]} · mediaani ${med(ump)} · max ${ump[ump.length - 1]}`);
  }
  const kaikki = lista.flatMap((s) => s.sanat);
  const pisimmat = [...new Set(kaikki)].sort((a, b) => b.length - a.length).slice(0, 8);
  console.log(`\nPisimmät sanat: ${pisimmat.map((w) => `${w} (${w.length})`).join(", ")}`);
  const lask = new Map<string, number>();
  kaikki.forEach((w) => lask.set(w, (lask.get(w) ?? 0) + 1));
  const yleisimmat = [...lask.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  console.log(`Yleisimmät sanat: ${yleisimmat.map(([w, k]) => `${w} ${k}`).join(", ")}`);
  console.log(`Sanasto: ${YHDYSSANAT.length} paria, ${SANAT.size} sanaa.`);
}

function kirjoita(lista: Sokkelo[]) {
  const rivi = (s: Sokkelo) => {
    const rivit: string[] = [];
    for (let r = 0; r < s.rivit; r++)
      rivit.push(s.sanat.slice(r * SARAKKEET, (r + 1) * SARAKKEET).map((w) => JSON.stringify(w)).join(", "));
    return `  {\n    id: "${s.id}", taso: "${s.taso}", rivit: ${s.rivit}, maali: ${s.maali},\n    sanat: [\n      ${rivit.join(",\n      ")},\n    ],\n    ratkaisu: [${s.ratkaisu.join(", ")}],\n  },`;
  };
  const sisalto = `// SANASOKKELO — ruudukot. GENEROITU: node scripts/run-ts.cjs scripts/alypelit-sokkelot.ts — älä muokkaa käsin.
// Id:t ovat pysyviä: uudet ruudukot lisätään loppuun, vanhoja ei muuteta. Järjestys kiertää helppo → keskivaikea → vaikea.
// Kelpoisuus tarkistetaan sanastosta (sanasto.ts); ratkaisu on yksi tarkistettu reitti vihjettä ja ratkaisunäkymää varten.
import type { Sokkelo } from "../tyypit";

export const SOKKELOT: Sokkelo[] = [
${lista.map(rivi).join("\n")}
];
`;
  writeFileSync(TIEDOSTO, sisalto);
}

/* ───────── pääohjelma ───────── */

function lataaVanhat(): Sokkelo[] {
  if (!existsSync(TIEDOSTO)) return [];
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require(TIEDOSTO) as { SOKKELOT: Sokkelo[] }).SOKKELOT ?? [];
}

function main() {
  const args = process.argv.slice(2);
  const vainTarkista = args.includes("--tarkista");
  const alusta = args.includes("--alusta");
  const maara = Number(args.find((a) => a.startsWith("--maara="))?.split("=")[1] ?? 90);

  const sanastoVirheet = tarkistaSanasto();
  if (sanastoVirheet.length) {
    sanastoVirheet.forEach((e) => console.error("✗ " + e));
    process.exit(1);
  }

  let lista = alusta ? [] : lataaVanhat();
  if (args.includes("--korvaa")) {
    // Hylätyt ruudukot (sanastomuutos tms.) generoidaan uudelleen samalle paikalle; muut säilyvät ennallaan.
    const hylatyt = new Set(
      tarkistaKokoelma(lista)
        .map((e) => e.split(":")[0])
        .filter((id) => /^s-\d{3}$/.test(id)),
    );
    const kaytto = new Map<string, number>();
    const parikaytto = new Map<string, number>();
    const varatut = new Set<string>();
    for (const s of lista) {
      if (hylatyt.has(s.id)) continue;
      s.sanat.forEach((w) => kaytto.set(w, (kaytto.get(w) ?? 0) + 1));
      for (let i = 1; i < s.ratkaisu.length; i++) {
        const k = `${s.sanat[s.ratkaisu[i - 1]]}|${s.sanat[s.ratkaisu[i]]}`;
        parikaytto.set(k, (parikaytto.get(k) ?? 0) + 1);
      }
      varatut.add(`${s.sanat[0]}→${s.sanat[s.maali]}`);
    }
    lista = lista.map((vanha, i) => {
      if (!hylatyt.has(vanha.id)) return vanha;
      let s: Sokkelo | null = null;
      for (let k = 0; k < 40 && !s; k++) {
        const katto = PARIKATTO + Math.floor(k / 10);
        s = generoi(vanha.taso, hajautus(`sokkelo-${i + 1}-${vanha.taso}-korvaus-${k}`), kaytto, parikaytto, varatut, katto);
      }
      if (!s) {
        console.error(`✗ ${vanha.id}: korvaavaa ruudukkoa ei saatu generoitua`);
        process.exit(1);
      }
      s.id = vanha.id;
      s.sanat.forEach((w) => kaytto.set(w, (kaytto.get(w) ?? 0) + 1));
      for (let j = 1; j < s.ratkaisu.length; j++) {
        const k = `${s.sanat[s.ratkaisu[j - 1]]}|${s.sanat[s.ratkaisu[j]]}`;
        parikaytto.set(k, (parikaytto.get(k) ?? 0) + 1);
      }
      varatut.add(`${s.sanat[0]}→${s.sanat[s.maali]}`);
      return s;
    });
    console.log(`Korvattu ${hylatyt.size} ruudukkoa: ${[...hylatyt].join(", ") || "–"}`);
    kirjoita(lista);
  } else if (!vainTarkista) {
    const vanhaVirhe = tarkistaKokoelma(lista);
    if (vanhaVirhe.length) {
      vanhaVirhe.forEach((e) => console.error("✗ " + e));
      console.error("Olemassa olevissa ruudukoissa virheitä — korjaa sanasto tai aja --alusta (muuttaa id:t).");
      process.exit(1);
    }
    const kaytto = new Map<string, number>();
    const parikaytto = new Map<string, number>();
    const varatut = new Set<string>();
    const merkitse = (s: Sokkelo) => {
      s.sanat.forEach((w) => kaytto.set(w, (kaytto.get(w) ?? 0) + 1));
      for (let i = 1; i < s.ratkaisu.length; i++) {
        const k = `${s.sanat[s.ratkaisu[i - 1]]}|${s.sanat[s.ratkaisu[i]]}`;
        parikaytto.set(k, (parikaytto.get(k) ?? 0) + 1);
      }
      varatut.add(`${s.sanat[0]}→${s.sanat[s.maali]}`);
    };
    lista.forEach(merkitse);
    const puuttuu = (t: SokkeloTaso) => maara - lista.filter((s) => s.taso === t).length;
    let kierros = 0;
    while (TASOT.some((t) => puuttuu(t) > 0)) {
      for (const taso of TASOT) {
        if (puuttuu(taso) <= 0) continue;
        const nro = lista.length + 1;
        let s: Sokkelo | null = null;
        // Ensin tiukka parikatto; jos ei onnistu, löysennetään vähitellen (raportoidaan).
        for (let k = 0; k < 80 && !s; k++) {
          const katto = PARIKATTO + Math.floor(k / 10);
          s = generoi(taso, hajautus(`sokkelo-${nro}-${taso}-${k}`), kaytto, parikaytto, varatut, katto);
          if (s && katto > PARIKATTO) console.log(`  (${taso} ${nro}: parikatto löysennetty ${katto}:ään)`);
        }
        if (!s) {
          console.error(`✗ ${taso}: ruudukkoa ${nro} ei saatu generoitua`);
          process.exit(1);
        }
        s.id = `s-${String(nro).padStart(3, "0")}`;
        lista.push(s);
        merkitse(s);
      }
      if (++kierros > 1000) break;
    }
    kirjoita(lista);
    console.log(`Kirjoitettu ${TIEDOSTO} (${lista.length} ruudukkoa).`);
  }

  const virheet = tarkistaKokoelma(lista);
  raportoi(lista);
  if (virheet.length) {
    console.error(`\n✗ ${virheet.length} virhettä:`);
    virheet.forEach((e) => console.error("  " + e));
    process.exit(1);
  }
  console.log(`\n✓ Kaikki ${lista.length} ruudukkoa läpäisivät tarkistukset.`);
}

main();
