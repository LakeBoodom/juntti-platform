// KAHVITAUKO 1.1 — kannen kohdistus ja pelijärjestys. Sama tarkistus kannassa: kt_kohdistuksen_virheet (SQL).
import type { Kansi, Kohdistus, Nro, NostoNro } from "./tyypit";

const NOSTO = new Set([1, 2, 3, 4, 5, 6]);
const onNosto = (x: unknown): x is NostoNro => typeof x === "number" && NOSTO.has(x);

/** Kohdistuksen virheet (tyhjä = kelvollinen tai kohdistusta ei ole). */
export function kohdistuksenVirheet(kansi: Pick<Kansi, "nauha" | "laatat"> & { kohdistus?: unknown }): string[] {
  const ko = kansi.kohdistus as Record<string, unknown> | null | undefined;
  if (ko == null) return [];
  if (typeof ko !== "object" || Array.isArray(ko)) return ["Kohdistus: pitää olla olio"];
  if (ko.versio !== 1) return ["Kohdistus: tuntematon versio (tuettu: 1)"];
  const v: string[] = [];
  if (Object.keys(ko).some((a) => !["versio", "paajuttu", "nauha", "laatat"].includes(a))) v.push("Kohdistus: tuntematon avain");
  const nrot: number[] = [];
  if (!onNosto(ko.paajuttu)) v.push("Kohdistus: pääjutun numero 1–6 puuttuu");
  else nrot.push(ko.paajuttu);
  if (ko.nauha != null) {
    if (!kansi.nauha) v.push("Kohdistus: kannessa ei ole nauhaa");
    else if (!onNosto(ko.nauha)) v.push("Kohdistus: nauhan numero 1–6");
    else nrot.push(ko.nauha);
  }
  const laattoja = Array.isArray(kansi.laatat) ? kansi.laatat.length : 0;
  if (ko.laatat != null) {
    if (!Array.isArray(ko.laatat) || ko.laatat.length !== laattoja) v.push(`Kohdistus: laattoja ${laattoja}, numeroita pitää olla yhtä monta`);
    else for (const n of ko.laatat) { if (!onNosto(n)) v.push("Kohdistus: laatan numero 1–6"); else nrot.push(n); }
  } else if (laattoja > 0) v.push("Kohdistus: laattojen numerot puuttuvat");
  if (new Set(nrot).size !== nrot.length) v.push("Kohdistus: sama kysymys kahdessa nostossa");
  return v;
}

/** Kelvollinen kohdistus tai null (vanha kansi tai virheellinen kohdistus → tavallinen aloitusnappi). */
export function lueKohdistus(kansi: Kansi | null | undefined): Kohdistus | null {
  if (!kansi?.kohdistus) return null;
  return kohdistuksenVirheet(kansi).length ? null : kansi.kohdistus;
}

/** Pelijärjestys: klikatun noston kysymys ensin, sitten jäljellä olevat 1–6 järjestyksessä, loppupeli 7 viimeisenä.
 *  aloitus = null tai 1 → 1, 2, 3, 4, 5, 6, 7. Vastaukset tallennetaan aina alkuperäiselle numerolle. */
export function pelijarjestys(aloitus: number | null | undefined): Nro[] {
  const a = onNosto(aloitus) ? aloitus : 1;
  return [a, ...([1, 2, 3, 4, 5, 6] as const).filter((n) => n !== a), 7] as Nro[];
}

/** Kaikki aloitukset, jotka kansi sallii (tavallinen nappi = 1 + kohdistetut nostot). Vuototarkistus käy nämä läpi. */
export function mahdollisetAloitukset(kansi: Kansi | null | undefined): NostoNro[] {
  const k = lueKohdistus(kansi);
  const s = new Set<NostoNro>([1]);
  if (k) {
    s.add(k.paajuttu);
    if (k.nauha) s.add(k.nauha);
    for (const n of k.laatat ?? []) s.add(n);
  }
  return [...s].sort((x, y) => x - y);
}
