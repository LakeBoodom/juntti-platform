// KULTTUURI uudella rungolla (aalto 1, Heikki 24.12.2026).
import { KULTTUURI } from "../kulttuuri";
import type { Runko3Asetus } from "./tyypit";

export const KULTTUURI3: Runko3Asetus = {
  kokoelma: KULTTUURI,
  aksentti: "#E8A320",
  koukku: "Kirjat, taide ja tarinat, jotka jokainen tuntee.",
  sisaanheitto: "kulttuurin-sekavisa",
  pelit: { otsikko: "Pelaa kulttuurilla", kumpi: ["kirjat"], tupla: "kulttuuri" },
  ajankohtaista: {
    /* Liputuspäivät. Agricolan ja Kiven päiville ei ole omaa visaa: päivän toinen aihe on suomen kieli ja kirjallisuus. */
    juhlapaivat: [
      { kk: 2, pv: 5, teksti: "Runebergin päivä", visa: "runebergin-paiva-ja-porvoo" },
      { kk: 2, pv: 28, teksti: "Kalevalan päivä", visa: "kalevala-tunnetko-kansalliseepoksemme" },
      { kk: 3, pv: 19, teksti: "Minna Canthin päivä", visa: "minna-canth-rohkea-kyna" },
      { kk: 4, pv: 9, teksti: "Agricolan ja suomen kielen päivä", visa: "suomen-murteet-ja-slangi" },
      { kk: 10, pv: 10, teksti: "Aleksis Kiven päivä", visa: "suomalaisen-kirjallisuuden-klassikot" },
    ],
  },
  promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [],
  juontajat: { src: "/20/kulttuuri/laura-mikko.webp", pos: "50% 30%" },
  suositukset: [{ visa: "kaija-koo-visa-hitit-ja-ura" }, { visa: "markka-ajan-suomi" }],
  muualla: {
    otsikko: "Kulttuuria muualla",
    linkit: [
      { nimi: "Tähdet ja legendat: kirjailijat", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-kirjailijat" },
      { nimi: "Musiikki", href: "/kokoelma/musiikki" },
      { nimi: "Historia", href: "/kokoelma/historia" },
    ],
  },
};
