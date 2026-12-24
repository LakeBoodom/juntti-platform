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
    reitit: ["rajanaapurit", "kuntaliitos", "junankuljettaja", "osavaltiot"],
    kumpi: ["maailma"],
    jarjesta: [{ pakka: "vuoret-korkeus", kysymys: "Laita vuoret korkeimmasta matalimpaan" }],
    kaikki: { nimi: "Kaikki karttapelit", href: KARTTAPELIT_SIVU },
  },
  ajankohtaista: {},
  promot: ["aikamatka", "kerrostalokyttaaja", "tupla"],
  tuplaPromo: "maantieto",
  osiot: [],
  juontajat: { src: "/juontajat/molemmat-miettivat.webp", pos: "50% 45%" },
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
