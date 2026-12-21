"use client";
// EILEN SUOMESSA — voittajapaikat pelin kartalla. Sama asema yhdessä lapussa; enintään kuusi lappua, jotta ne mahtuvat
// kapeimmallekin puhelimelle. Kartta on kuva: samat tiedot ovat sivulla tekstinä.
import { KARTTANIMI, type PaivaAsema, type PaivaRivi } from "@/lib/saaniekka/paiva";
import SaaKartta from "./SaaKartta";

export default function PaivaKartta({ rivit }: { rivit: PaivaRivi[] }) {
  const asemat: PaivaAsema[] = [], lajit = new Map<string, string[]>();
  for (const r of rivit) {
    const a = r.asemat[0];
    if (!lajit.has(a.id)) { if (asemat.length >= 6) continue; asemat.push(a); }
    lajit.set(a.id, [...(lajit.get(a.id) ?? []), KARTTANIMI[r.laji]]);
  }
  if (asemat.length < 2) return null;
  return (
    <SaaKartta
      asemat={asemat}
      lukittu={false}
      tieto={(a) => { const l = lajit.get(a.id)!; return { tila: "valittavissa", rivi2: l.length > 1 ? `${l[0]} +${l.length - 1}` : l[0], label: "" }; }}
    />
  );
}
