// ELOKUVAT uudella rungolla (aalto 1, Heikki 24.12.2026).
import { ELOKUVAT } from "../elokuvat";
import type { Runko3Asetus } from "./tyypit";

export const ELOKUVAT3: Runko3Asetus = {
  kokoelma: ELOKUVAT,
  aksentti: "#FF7A5C",
  koukku: "Klassikot, hahmot ja kohtaukset, jotka jäivät mieleen.",
  sisaanheitto: "elokuvien-sekavisa",
  /* Heikin järjestys 30.12.2026: kotimaiset → pelit → Hollywood → Ajankohtaista → klassikot → Mikä maa? */
  karki: { osio: "kotimaiset-elokuvat" },
  jarjestys: { promot: 2, ekaPromo: "mika-maa" },
  pelit: {
    otsikko: "Elokuvapelit",
    kumpi: ["elokuvat"],
  },
  /* media + elokuva = ohjaajat */
  ajankohtaista: { synttarit: [{ ryhma: "nayttelijat" }, { ryhma: "media", laji: "elokuva" }] },
  promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [],
  suositukset: [{ visa: "putous-visa-tunnetko-sketsisuosikin" }, { visa: "kalevala-tunnetko-kansalliseepoksemme" }],
  muualla: {
    otsikko: "Elokuvia muualla",
    linkit: [
      { nimi: "Tähdet ja legendat: näyttelijät", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-nayttelijat" },
      { nimi: "TV ja suoratoisto", href: "/kokoelma/tv" },
      { nimi: "Nostalgia: elokuvat", href: "/kokoelma/nostalgia#osio-nostalgia-elokuvat" },
    ],
  },
};
