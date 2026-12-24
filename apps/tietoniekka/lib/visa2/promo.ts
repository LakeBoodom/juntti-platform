// VISASIVUN PELIBANNERI (Heikki 24.12.2026): yksi iso banneri visan aiheen mukaan, muut pelit pieninä kortteina sen alla.
// Ei visasivu 2.0:n visoissa (oma alaosa), henkilöhaasteissa, Päivän visassa eikä lasten visoissa.
// Aihe ratkaisee aina saman pelin: valinta ei riipu päivästä, koska sivu voi olla välimuistissa pitkään.
export type PromoPeli = "aikamatka" | "kelikamera" | "saaniekka" | "kerrostalokyttaaja";
export const PROMOPELIT: PromoPeli[] = ["aikamatka", "kelikamera", "saaniekka", "kerrostalokyttaaja"];

export type PromoVisa = { slug: string | null; collection: string | null; subcollection?: string | null; paikkakunnat?: string[] | null };

/** Moottoriurheilun visat ilman omaa merkintää kannassa: tunnistetaan osoitteesta. */
const MOOTTORI = /ralli|formula|(^|-)f1(-|$)|moottori|motogp|nascar|ajot(-|$)|imatranajo|grand-prix/;
const AIKAMATKA = new Set(["historia", "kulttuuri", "musiikki", "vaalit", "juhlat"]);
const SAANIEKKA = new Set(["luonto", "matkakohteet"]);

/** henkilonLaji = celebrities.laji, vain henkilövisassa. */
export function visanPromo(v: PromoVisa, henkilonLaji?: string | null): PromoPeli {
  const kokoelma = v.collection ?? "";
  if (kokoelma === "tunnetut-henkilot") return henkilonLaji === "moottoriurheilu" ? "kelikamera" : "aikamatka";
  if (AIKAMATKA.has(kokoelma)) return "aikamatka";
  if (SAANIEKKA.has(kokoelma) || v.subcollection === "maa-ja-avaruus") return "saaniekka";
  /* Kaupungit, paikkakuntien tapahtumat ja seurat sekä moottoriurheilu: Suomen teiden varsilta. */
  if (v.paikkakunnat?.length || (kokoelma === "urheilu" && (v.subcollection === "ralli" || v.subcollection === "formula-1" || MOOTTORI.test(v.slug ?? "")))) return "kelikamera";
  return "kerrostalokyttaaja";
}
