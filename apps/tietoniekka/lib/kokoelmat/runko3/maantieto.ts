// MAANTIETO uudella rungolla (aalto 2, Heikki 24.12.2026). Kannan arvot pysyvät: collection "matkakohteet", category "maantieto".
import { KARTTAPELIT_SIVU } from "@/lib/karttapelit";
import { MATKAKOHTEET } from "../matkakohteet";
import type { Runko3Asetus } from "./tyypit";

export const MAANTIETO3: Runko3Asetus = {
  kokoelma: MATKAKOHTEET,
  aksentti: "#5CC8FF",
  koukku: "Löydät sen kartalta. Löydätkö ilman karttaa?",
  /* PAIKANPITÄJÄ: vaihdetaan maantiedon sekavisaan, kun se on kannassa (ennen mergeä). */
  sisaanheitto: "tiedatko-lontoosta-kaiken",
  paivanPelit: { otsikko: "Tänään kartalla", pelit: ["mika-maa", "saaniekka", "kelikamera"] },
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
