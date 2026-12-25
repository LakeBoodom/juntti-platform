// URHEILU uudella rungolla (aalto 3, Heikki 25.12.2026). Jääkiekolla ja jalkapallolla on omat sivut: lajivalitsin vie
// niihin, eikä niiden visoja, henkilöitä tai synttäreitä toisteta täällä.
import { URHEILU } from "../urheilu";
import type { Runko3Asetus } from "./tyypit";

const LAJIT = ["moottoriurheilu", "talviurheilu", "yleisurheilu", "koripallo", "tennis", "golf", "kamppailulajit", "muu-urheilu"];

export const URHEILU3: Runko3Asetus = {
  kokoelma: URHEILU,
  aksentti: "#5BE3A1",
  koukku: "Olympiasankarit ja suuret hetket. Kuinka hyvin tunnet urheilun?",
  sisaanheitto: "urheilun-sekavisa",
  karki: { osio: "talviurheilu" },
  lajit: {
    nimi: "Valitse laji",
    omatSivut: [
      { slug: "jaakiekko", nimi: "Jääkiekko", href: "/kokoelma/jaakiekko" },
      { slug: "jalkapallo", nimi: "Jalkapallo", href: "/kokoelma/jalkapallo" },
    ],
  },
  pelit: {
    otsikko: "Urheilupelit",
    kumpi: ["urheilu"],
    kaikki: { nimi: "Kaikki Kumpi?-pelit", href: "/kumpi" },
    linkit: [{ nimi: "Järjestä: Urheiluhetket", href: "/peli/jarjesta/urheiluhetket" }],
  },
  ajankohtaista: {
    synttarit: LAJIT.map((laji) => ({ ryhma: "urheilijat" as const, laji })),
    kaudet: [{ kausi: { alku: "2026-12-28", loppu: "2027-01-06" }, merkki: "Mäkiviikko", teksti: "Tunnetko Keski-Euroopan mäkiviikon?", href: "/visa/neljan-maen-turnaus-visa?aloita=1" }],
  },
  promot: ["saaniekka", "mika-maa", "aikamatka", "kelikamera", "kerrostalokyttaaja"],
  osiot: [],
  henkilot: { otsikko: "Tähdet ja legendat", lajit: LAJIT },
  suositukset: [{ visa: "musiikin-sekavisa" }, { visa: "maantiedon-sekavisa" }],
  muualla: {
    otsikko: "Urheilua muualla",
    linkit: [
      { nimi: "Jääkiekko", href: "/kokoelma/jaakiekko" },
      { nimi: "Jalkapallo", href: "/kokoelma/jalkapallo" },
      { nimi: "Tähdet ja legendat: urheilijat", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-urheilijat" },
    ],
  },
};
