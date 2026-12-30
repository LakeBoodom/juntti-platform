// SUOSITTELUMALLI — aiheen visat järjestyksessä: kiinnitetyt, tarkemman aiheen visat ja lopuksi muu kokoelma, kukin suosituimmasta
// alkaen (suosio_90pv). Samaa alakokoelmaa on peräkkäin enintään kaksi, jotta rivillä on vaihtelua. Aihetta ei venytetä:
// jos visoja on vähän, osio on lyhyt.
import { visanKoti } from "@/lib/visanKokoelma";
import type { Visarivi } from "@/lib/visa3/samasta";
import type { JatkoAihe } from "./pelienJatko";

/** Kuudelle paikalle ehdokkaita niin monta, että jo pelatut voidaan ohittaa. */
const EHDOKKAITA = 14;
const SAMAA_PERAKKAIN = 2;

const tagit = (v: Visarivi) => new Set([v.subcollection, v.genre, ...(v.section_tags ?? [])].filter((t): t is string => !!t));
const suosituin = (a: Visarivi, b: Visarivi) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0) || a.id.localeCompare(b.id);

/** Kuuluuko visa kokoelmaan: oma koti, tai Nostalgialla ja Euroviisuilla tagi, koska niiden visat ovat muissa kokoelmissa. */
function kuuluu(v: Visarivi, kokoelma: string): boolean {
  if (visanKoti(v).key === kokoelma) return true;
  if (kokoelma === "nostalgia") return tagit(v).has("nostalgia");
  return kokoelma === "euroviisut" && [...tagit(v)].some((t) => t.startsWith("euroviisu"));
}

function vaihtelua(lista: Visarivi[]): Visarivi[] {
  const jono = [...lista], ulos: Visarivi[] = [];
  while (jono.length) {
    const viimeiset = ulos.slice(-SAMAA_PERAKKAIN);
    const sama = viimeiset.length === SAMAA_PERAKKAIN && viimeiset.every((v) => v.subcollection && v.subcollection === viimeiset[0].subcollection) ? viimeiset[0].subcollection : null;
    const i = sama ? jono.findIndex((v) => v.subcollection !== sama) : 0;
    ulos.push(...jono.splice(Math.max(0, i), 1));
  }
  return ulos;
}

/** Suosituimmat visat, yksi kokoelmaa kohti kierroksella. Juhlien visat vain Juhlat-aiheessa: kauden jälkeen ne olisivat vanhoja. */
export function suosituimmatVisat(rivit: Visarivi[], n = EHDOKKAITA): Visarivi[] {
  const jono = rivit.filter((v) => visanKoti(v).key !== "juhlat" && visanKoti(v).key !== "aikamatka").sort(suosituin), ulos: Visarivi[] = [];
  while (jono.length && ulos.length < n) {
    const kierros = new Set<string>();
    for (const v of [...jono]) {
      const koti = visanKoti(v).key;
      if (kierros.has(koti)) continue;
      kierros.add(koti);
      ulos.push(v);
      jono.splice(jono.indexOf(v), 1);
    }
  }
  return ulos.slice(0, n);
}

export function aiheenVisat(rivit: Visarivi[], a: JatkoAihe): Visarivi[] {
  const { kokoelma, ensin = [], sanat, pois } = a;
  if (!kokoelma) return suosituimmatVisat(rivit);
  const slugilla = new Map(rivit.map((r) => [r.slug, r]));
  const kiinnitetyt = ensin.flatMap((s) => slugilla.get(s) ?? []);
  if (a.vainEnsin) return kiinnitetyt;
  const nimi = (v: Visarivi) => `${v.display_title ?? ""} ${v.title}`;
  const muut = rivit.filter((v) => kuuluu(v, kokoelma) && !kiinnitetyt.includes(v) && !pois?.test(nimi(v))).sort(suosituin);
  const tarkka = (v: Visarivi) => !!sanat?.test(nimi(v)) || !!a.tagit?.some((t) => tagit(v).has(t));
  return [...kiinnitetyt, ...vaihtelua(muut.filter(tarkka)), ...vaihtelua(muut.filter((v) => !tarkka(v)))].slice(0, EHDOKKAITA);
}
