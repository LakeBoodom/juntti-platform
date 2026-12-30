// EHDOTUSMALLI, kierros 2 (Heikki 30.12.2026) — aiheen visat järjestyksessä. Yleiset visat ovat aina ennen kohdevisoja: ensin pelin
// alateema, sitten ankkurit (järjestys vaihtuu päivittäin) ja muut suosituimmasta alkaen. Suosio (suosio_90pv) ratkaisee vain saman
// portaan sisällä, joten kapea visa ei nouse yleisen ohi, vaikka sitä pelattaisiin enemmän. Riville valitsee selain (jatkoValinta.ts).
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import type { Visarivi } from "@/lib/visa3/samasta";
import { ANKKURIT, juhlatJarjestyksessa, kuuluuAiheeseen } from "./ankkurit";
import type { VisaEhdokas } from "./jatkoValinta";
import type { JatkoAihe } from "./pelienJatko";
import { onPaattynyt, visanTaso } from "./tasot";

export type AiheenVisa = VisaEhdokas & { rivi: Visarivi };

/** Kuudelle paikalle ehdokkaita niin monta, että jo pelatut voidaan ohittaa. */
const YLEISIA = 12, KOHTEITA = 8;
const SAMAA_PERAKKAIN = 2;
const HENKILOT = "tunnetut-henkilot";

const suosituin = (a: Visarivi, b: Visarivi) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0) || a.id.localeCompare(b.id);
const paikka = (l: string[] | undefined, v: Visarivi) => { const i = l?.indexOf(v.slug ?? "") ?? -1; return i < 0 ? Infinity : i; };
const jarjestyksessa = (l: string[] | undefined) => (a: Visarivi, b: Visarivi) => { const x = paikka(l, a), y = paikka(l, b); return x === y ? suosituin(a, b) : x - y; };
const yleinen = (v: Visarivi) => visanTaso(v).taso === "yleinen";

/** Samaa osiota on peräkkäin enintään kaksi, jotta rivillä on vaihtelua. */
function vaihtelua(lista: Visarivi[]): Visarivi[] {
  const jono = [...lista], ulos: Visarivi[] = [], osio = (v: Visarivi) => v.subcollection ?? v.section_tags?.[0];
  while (jono.length) {
    const viimeiset = ulos.slice(-SAMAA_PERAKKAIN);
    const sama = viimeiset.length === SAMAA_PERAKKAIN && viimeiset.every((v) => osio(v) && osio(v) === osio(viimeiset[0])) ? osio(viimeiset[0]) : null;
    ulos.push(...jono.splice(Math.max(0, sama ? jono.findIndex((v) => osio(v) !== sama) : 0), 1));
  }
  return ulos;
}

function ehdokas(rivi: Visarivi, lisa: Partial<VisaEhdokas> = {}): AiheenVisa {
  const t = visanTaso(rivi);
  return { id: rivi.id, rivi, ...(t.taso === "kohde" && { kohde: { tyyppi: t.tyyppi, avain: t.avain } }), ...lisa };
}

/** Kokoelman perusrivi: ankkurit, muut yleiset ja kohdevisat. Sama kaikille aiheen peleille. */
function perusrivi(rivit: Visarivi[], kokoelma: string, iso: string): { yleiset: Visarivi[]; kohteet: Visarivi[] } {
  const visat = rivit.filter((v) => kuuluuAiheeseen(v, kokoelma)), asetus = ANKKURIT[kokoelma];
  if (kokoelma === "juhlat") {
    const j = juhlatJarjestyksessa(visat.filter(yleinen), iso);
    return { yleiset: [...j.ankkurit, ...j.muut], kohteet: visat.filter((v) => !yleinen(v)) };
  }
  const ankkurit = sekoitaSiemenella(visat.filter((v) => asetus?.ankkurit.includes(v.slug ?? "")), siemen(`ankkurit:${kokoelma}:${iso}`));
  /* Tähdet ja legendat on pelkkiä henkilövisoja: luettelo pitää alat vuorotellen, joten sitä ei sekoiteta. */
  if (kokoelma === HENKILOT) return { yleiset: [], kohteet: [...visat].sort(jarjestyksessa([...asetus.ankkurit, ...(asetus.kohteet ?? [])])) };
  const muut = visat.filter((v) => !ankkurit.includes(v));
  return {
    yleiset: [...ankkurit, ...vaihtelua(muut.filter(yleinen).sort(suosituin))],
    kohteet: muut.filter((v) => !yleinen(v)).sort((a, b) => Number(onPaattynyt(a, iso)) - Number(onPaattynyt(b, iso)) || jarjestyksessa(asetus?.kohteet)(a, b)),
  };
}

/** Yksi kustakin listasta kierroksella. */
function vuorotellen<T>(listat: T[][]): T[] {
  return Array.from({ length: Math.max(0, ...listat.map((l) => l.length)) }, (_, i) => listat.flatMap((l) => (l[i] === undefined ? [] : [l[i]]))).flat();
}

/** Peli ilman aihetta: kokoelmien ankkurit suosituimmasta alkaen, riville yksi kokoelmaa kohti. Juhlat puuttuvat: kauden jälkeen ne olisivat vanhoja. */
export function yleislista(rivit: Visarivi[], n = 2 * YLEISIA): AiheenVisa[] {
  const slugilla = new Map(rivit.map((r) => [r.slug, r])), kaytetyt = new Set<string>();
  const ryhmat = Object.entries(ANKKURIT).filter(([k]) => k !== HENKILOT && k !== "juhlat").map(([ryhma, a]) => a.ankkurit.flatMap((s) => {
    const v = slugilla.get(s);
    if (!v || kaytetyt.has(s)) return [];
    kaytetyt.add(s);
    return [ehdokas(v, { ryhma })];
  }).sort((a, b) => suosituin(a.rivi, b.rivi)));
  return vuorotellen(ryhmat.sort((a, b) => suosituin(a[0].rivi, b[0].rivi))).slice(0, n);
}

export function aiheenVisat(rivit: Visarivi[], a: JatkoAihe, iso: string): AiheenVisa[] {
  if (!a.kokoelma) return yleislista(rivit);
  const slugilla = new Map(rivit.map((r) => [r.slug, r]));
  const poimi = (l: string[] = []) => l.flatMap((s) => slugilla.get(s) ?? []);
  const nimi = (v: Visarivi) => `${v.display_title ?? ""} ${v.title}`;
  const sallittu = (v: Visarivi) => !a.pois?.test(nimi(v));
  const oma = a.kohteenSanat ? rivit.filter((v) => !yleinen(v) && a.kohteenSanat!.test(nimi(v)) && [a.kokoelma].flat().some((k) => kuuluuAiheeseen(v, k!))) : [];
  /* Seuran oma visa ennen paikallisottelua, jossa on toinenkin seura. */
  const karki = [...oma.filter(sallittu).sort(suosituin), ...oma.filter((v) => !sallittu(v)).sort(suosituin), ...poimi(a.karki)], ensin = poimi(a.ensin);
  if (a.vainEnsin) return ensin.map((v) => ehdokas(v));
  const kokoelmat = [a.kokoelma].flat();
  const rivi = kokoelmat.map((k) => perusrivi(rivit, k, iso));
  const kelpaa = (v: Visarivi) => !karki.includes(v) && !ensin.includes(v) && sallittu(v);
  const tarkka = (v: Visarivi) => !!a.sanat?.test(nimi(v)) || !!a.tagit?.some((t) => v.subcollection === t || v.section_tags?.includes(t));
  const yleiset = [...new Set(vuorotellen(rivi.map((r) => r.yleiset)))].filter(kelpaa), kohteet = [...new Set(vuorotellen(rivi.map((r) => r.kohteet)))].filter(kelpaa);
  const teema = [...ensin.filter(yleinen), ...yleiset.filter(tarkka).sort(jarjestyksessa(kokoelmat.flatMap((k) => ANKKURIT[k]?.ankkurit ?? [])))];
  return [
    ...karki.map((v) => ehdokas(v, { karki: true })),
    ...teema.slice(0, YLEISIA / 2).map((v) => ehdokas(v, { teema: true })), ...yleiset.filter((v) => !tarkka(v)).slice(0, YLEISIA).map((v) => ehdokas(v)),
    ...[...ensin.filter((v) => !yleinen(v)), ...kohteet.filter(tarkka), ...kohteet.filter((v) => !tarkka(v))].slice(0, kokoelmat.includes(HENKILOT) ? YLEISIA : KOHTEITA).map((v) => ehdokas(v)),
  ];
}
