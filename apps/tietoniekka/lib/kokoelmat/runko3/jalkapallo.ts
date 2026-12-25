// JALKAPALLO uudella rungolla (aalto 3, Heikki 25.12.2026). Seuravisat ovat seuravalitsimessa, muut osioissa.
import { jalkapalloSeura } from "@/lib/jalkapallo";
import { JALKAPALLO } from "../jalkapallo";
import type { Runko3Asetus } from "./tyypit";

export const JALKAPALLO3: Runko3Asetus = {
  kokoelma: JALKAPALLO,
  aksentti: "#35D6A0",
  koukku: "Huuhkajat ja suurseurat. Kuinka hyvin tunnet jalkapallon?",
  sisaanheitto: "jalkapallon-sekavisa",
  karki: { osio: "maajoukkueet" },
  seurat: {
    nimi: "Valitse seura",
    /* Kannassa ei ole Veikkausliigan seurojen visoja. */
    ryhmat: [{ osio: "valioliigan-seurat", nimi: "Valioliiga" }, { osio: "suurseurat", nimi: "Euroopan suurseurat" }],
    tiedot: jalkapalloSeura,
  },
  pelit: {
    otsikko: "Jalkapallopelit",
    kumpi: ["jalkapallo"],
    kaikki: { nimi: "Kaikki Kumpi?-pelit", href: "/kumpi" },
    linkit: [
      { nimi: "Järjestä: Maaottelut", href: "/peli/jarjesta/jalkapallo-maaottelut" },
      { nimi: "Järjestä: Maaottelumaalit", href: "/peli/jarjesta/jalkapallo-maaottelumaalit" },
    ],
  },
  ajankohtaista: { synttarit: [{ ryhma: "urheilijat", laji: "jalkapallo" }] },
  megavisa: "valioliiga-megavisa",
  promot: ["mika-maa", "aikamatka", "kelikamera", "saaniekka", "kerrostalokyttaaja"],
  osiot: [
    { slug: "maajoukkueet", otsikko: "Maajoukkueet ja MM-kisat" },
    { slug: "valioliiga" },
    { slug: "mestarien-liiga" },
    { slug: "suomalaiset-euroopassa" },
  ],
  henkilot: { otsikko: "Tähdet ja legendat", lajit: ["jalkapallo"] },
  suositukset: [{ visa: "musiikin-sekavisa" }, { visa: "historian-sekavisa" }],
  muualla: {
    otsikko: "Jalkapalloa muualla",
    linkit: [
      { nimi: "Urheilu", href: "/kokoelma/urheilu" },
      { nimi: "Jääkiekko", href: "/kokoelma/jaakiekko" },
      { nimi: "Tähdet ja legendat: urheilijat", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-urheilijat" },
    ],
  },
};
