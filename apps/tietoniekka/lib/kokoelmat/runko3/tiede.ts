// TIEDE JA TEKNOLOGIA uudella rungolla (aalto 1, 24.12.2026).
import { TIEDE } from "../tiede";
import type { Runko3Asetus } from "./tyypit";
import { PROMOT, jarjestaKortit, osiot } from "./yhteiset";

export const TIEDE3: Runko3Asetus = {
  kokoelma: TIEDE,
  aksentti: TIEDE.accent,
  koukku: "Keho, avaruus ja keksinnöt. Kuinka paljon tiedät?",
  sisaanheitto: "tieteen-sekavisa",
  pelit: {
    otsikko: "Pelaa tieteellä",
    kortit: [{ laji: "kumpi", teema: "tiede" }, ...jarjestaKortit("tiede")],
  },
  /* Vain datasta: tieteen ja talouden vaikuttajien syntymäpäivät, jos henkilöllä on visa. */
  ajankohtaista: { synttarit: ["vaikuttajat"] },
  promot: PROMOT,
  osiot: osiot(TIEDE),
  muualla: {
    otsikko: "Tiedettä muualla",
    linkit: [
      { nimi: "Luonto", href: "/kokoelma/luonto" },
      { nimi: "Historia", href: "/kokoelma/historia" },
      { nimi: "Maantieto", href: "/kokoelma/matkakohteet" },
    ],
  },
};
