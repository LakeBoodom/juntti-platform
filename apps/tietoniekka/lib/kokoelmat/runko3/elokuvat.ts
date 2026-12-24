// ELOKUVAT uudella rungolla (aalto 1, 24.12.2026).
import { ELOKUVAT } from "../elokuvat";
import type { Runko3Asetus } from "./tyypit";
import { PROMOT, jarjestaKortit, osiot } from "./yhteiset";

export const ELOKUVAT3: Runko3Asetus = {
  kokoelma: ELOKUVAT,
  aksentti: ELOKUVAT.accent,
  koukku: "Klassikot, hahmot ja kohtaukset, jotka jäivät mieleen.",
  sisaanheitto: "elokuvien-sekavisa",
  pelit: {
    otsikko: "Pelaa elokuvilla",
    kortit: [{ laji: "kumpi", teema: "harry-potter" }, { laji: "kumpi", teema: "elokuvat" }, ...jarjestaKortit("elokuvat")],
  },
  /* Näyttelijät ja ohjaajat (media = media- ja elokuvantekijät). */
  ajankohtaista: { synttarit: ["nayttelijat", "media"] },
  promot: PROMOT,
  osiot: osiot(ELOKUVAT),
  muualla: {
    otsikko: "Elokuvia muualla",
    linkit: [
      { nimi: "TV ja suoratoisto", href: "/kokoelma/tv" },
      { nimi: "Tähdet ja legendat: näyttelijät", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-nayttelijat" },
      { nimi: "Nostalgia", href: "/kokoelma/nostalgia" },
    ],
  },
};
