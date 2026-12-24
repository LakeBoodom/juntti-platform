// TV JA SUORATOISTO uudella rungolla (aalto 1, Heikki 24.12.2026).
import { TV } from "../tv";
import type { Runko3Asetus } from "./tyypit";

export const TV3: Runko3Asetus = {
  kokoelma: TV,
  aksentti: "#FF6FAE",
  koukku: "Sarjat, joita koko Suomi katsoi.",
  sisaanheitto: "tv-sarjojen-sekavisa",
  pelit: {
    otsikko: "Tv-pelit",
    kumpi: ["tv-sarjat"],
    jarjesta: ["tv-sarjat-alkamisvuosi", "tv-sarjat-kaudet"],
    tupla: "tv-ja-suoratoisto",
  },
  ajankohtaista: { synttarit: [{ ryhma: "nayttelijat" }] },
  promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [],
  suositukset: [{ visa: "talvisota-sotaklassikko" }, { visa: "kaija-koo-visa-hitit-ja-ura" }],
  muualla: {
    otsikko: "Televisiota muualla",
    linkit: [
      { nimi: "Nostalgia: tv ja viihde", href: "/kokoelma/nostalgia#osio-nostalgia-tv" },
      { nimi: "Tähdet ja legendat: näyttelijät", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-nayttelijat" },
      { nimi: "Elokuvat", href: "/kokoelma/elokuvat" },
    ],
  },
};
