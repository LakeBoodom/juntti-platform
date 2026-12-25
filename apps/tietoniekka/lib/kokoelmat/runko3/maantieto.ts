// MAANTIETO uudella rungolla (aalto 2, Heikki 24.12.2026). Kannan arvot pysyvät: collection "matkakohteet", category "maantieto".
import { KARTTAPELIT_SIVU } from "@/lib/karttapelit";
import { MATKAKOHTEET } from "../matkakohteet";
import type { Runko3Asetus } from "./tyypit";

export const MAANTIETO3: Runko3Asetus = {
  kokoelma: MATKAKOHTEET,
  aksentti: "#5CC8FF",
  koukku: "Maat, pääkaupungit ja maailman ääret. Kuinka hyvin tunnet karttasi?",
  sisaanheitto: "maantiedon-sekavisa",
  paivanPelit: { otsikko: "Tänään kartalla", pelit: ["saaniekka", "kelikamera", "mika-maa"] },
  pelit: {
    otsikko: "Karttapelit",
    osionJalkeen: true,
    /* Enintään kolme korttia, loput linkistä (Heikki 24.12.2026). */
    kuvakortit: ["rajanaapurit", "kuntaliitos", "junankuljettaja"],
    kaikki: { nimi: "Kaikki karttapelit", href: KARTTAPELIT_SIVU },
  },
  ajankohtaista: {},
  megavisa: "maailman-kolkat-mega",
  promot: ["aikamatka", "kerrostalokyttaaja", "tupla"],
  tuplaPromo: "maantieto",
  kaistapari: { kumpi: "maailma" },
  osiot: [],
  suositukset: [{ visa: "suomen-suurpedot-visa-tunnetko-huippupedot" }, { visa: "musiikin-sekavisa" }],
  muualla: {
    otsikko: "Maantietoa muualla",
    linkit: [
      { nimi: "Suomen kaupungit", href: "/kokoelma/kaupungit" },
      { nimi: "Kuvavisat", href: "/kokoelma/kuvavisat" },
      { nimi: "Luonto", href: "/kokoelma/luonto" },
    ],
  },
};
