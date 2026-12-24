// TIEDE JA TEKNOLOGIA uudella rungolla (aalto 1, Heikki 24.12.2026).
import { TIEDE } from "../tiede";
import type { Runko3Asetus } from "./tyypit";

export const TIEDE3: Runko3Asetus = {
  kokoelma: TIEDE,
  aksentti: "#4FD1FF",
  koukku: "Keho, avaruus ja keksinnöt. Kuinka paljon tiedät?",
  sisaanheitto: "tieteen-sekavisa",
  pelit: {
    otsikko: "Pelaa tieteellä",
    kumpi: ["tiede"],
    jarjesta: [
      { pakka: "keksinnot", kysymys: "Laita keksinnöt vanhimmasta uusimpaan" },
      { pakka: "tieteen-kaannekohdat", kysymys: "Mitä tieteessä tapahtui ensin?" },
      { pakka: "yritykset-perustamisvuosi", kysymys: "Laita yhtiöt vanhimmasta uusimpaan" },
    ],
  },
  ajankohtaista: { synttarit: [{ ryhma: "vaikuttajat", laji: "tiede" }] },
  promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [],
  juontajat: { src: "/juontajat/molemmat-miettivat.webp", pos: "50% 45%" },
  suositukset: [{ visa: "suomen-suurpedot-visa-tunnetko-huippupedot" }, { visa: "putous-visa-tunnetko-sketsisuosikin" }],
  muualla: {
    otsikko: "Tiedettä muualla",
    linkit: [
      { nimi: "Luonto", href: "/kokoelma/luonto" },
      { nimi: "Maantieto", href: "/kokoelma/matkakohteet" },
      { nimi: "Historia", href: "/kokoelma/historia" },
    ],
  },
};
