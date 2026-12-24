// KULTTUURI uudella rungolla (aalto 1, 24.12.2026).
import { KULTTUURI } from "../kulttuuri";
import type { Runko3Asetus } from "./tyypit";
import { PROMOT, jarjestaKortit, osiot } from "./yhteiset";

export const KULTTUURI3: Runko3Asetus = {
  kokoelma: KULTTUURI,
  aksentti: KULTTUURI.accent,
  koukku: "Kirjat, taide ja tarinat, jotka jokainen tuntee.",
  sisaanheitto: "kulttuurin-sekavisa",
  pelit: {
    otsikko: "Pelaa kulttuurilla",
    kortit: [{ laji: "tupla", teema: "kulttuuri" }, { laji: "kumpi", teema: "kirjat" }, ...jarjestaKortit("kulttuuri")],
  },
  ajankohtaista: {
    synttarit: ["kirjailijat"],
    /* Kulttuurin liputuspäivät; rivi vie päivään sopivaan visaan. */
    paivat: [
      { kk: 2, pv: 5, teksti: "Runebergin päivä", visa: "runebergin-paiva-ja-porvoo" },
      { kk: 2, pv: 28, teksti: "Kalevalan päivä", visa: "kalevala-tunnetko-kansalliseepoksemme" },
      { kk: 3, pv: 19, teksti: "Minna Canthin päivä", visa: "minna-canth-rohkea-kyna" },
      { kk: 4, pv: 9, teksti: "Mikael Agricolan päivä: suomen kielen päivä", visa: "suomen-murteet-ja-slangi" },
      { kk: 10, pv: 10, teksti: "Aleksis Kiven päivä", visa: "suomalaisen-kirjallisuuden-klassikot" },
    ],
  },
  promot: PROMOT,
  osiot: osiot(KULTTUURI),
  muualla: {
    otsikko: "Kulttuuria muualla",
    linkit: [
      { nimi: "Historia", href: "/kokoelma/historia" },
      { nimi: "Tähdet ja legendat: kirjailijat ja taiteilijat", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-kirjailijat" },
      { nimi: "Musiikki", href: "/kokoelma/musiikki" },
    ],
  },
};
