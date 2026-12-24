// TV JA SUORATOISTO uudella rungolla (aalto 1, 24.12.2026).
import { TV } from "../tv";
import type { Runko3Asetus } from "./tyypit";
import { PROMOT, jarjestaKortit, osiot } from "./yhteiset";

export const TV3: Runko3Asetus = {
  kokoelma: TV,
  aksentti: TV.accent,
  koukku: "Sarjat, joita koko Suomi katsoi.",
  sisaanheitto: "tv-sarjojen-sekavisa",
  pelit: {
    otsikko: "Pelaa sarjoilla",
    kortit: [{ laji: "tupla", teema: "tv-ja-suoratoisto" }, { laji: "kumpi", teema: "tv-sarjat" }, ...jarjestaKortit("tv")],
  },
  ajankohtaista: { synttarit: ["nayttelijat"] },
  promot: PROMOT,
  osiot: osiot(TV),
  muualla: {
    otsikko: "Sarjoja muualla",
    linkit: [
      { nimi: "Elokuvat", href: "/kokoelma/elokuvat" },
      { nimi: "Nostalgia: tv ja viihde", href: "/kokoelma/nostalgia#osio-nostalgia-tv" },
      { nimi: "Tähdet ja legendat: näyttelijät", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-nayttelijat" },
    ],
  },
};
