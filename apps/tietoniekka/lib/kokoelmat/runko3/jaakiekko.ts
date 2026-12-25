// JÄÄKIEKKO uudella rungolla (aalto 3, Heikki 25.12.2026). Seuravisat ovat seuravalitsimessa, muut osioissa.
import { jaakiekkoSeura } from "@/lib/jaakiekko";
import { JAAKIEKKO } from "../jaakiekko";
import type { Runko3Asetus } from "./tyypit";

export const JAAKIEKKO3: Runko3Asetus = {
  kokoelma: JAAKIEKKO,
  aksentti: "#4FD1F5",
  koukku: "Leijonat, Liiga ja NHL. Kuinka hyvin tunnet jääkiekon?",
  sisaanheitto: "jaakiekon-sekavisa",
  karki: { osio: "liigan-kohokohdat" },
  seurat: {
    nimi: "Valitse seura",
    /* Kannassa ei ole NHL-seurojen visoja. */
    ryhmat: [{ osio: "liigaseurat", nimi: "Liiga" }, { osio: "mestis", nimi: "Mestis" }],
    tiedot: jaakiekkoSeura,
  },
  pelit: {
    otsikko: "Jääkiekkopelit",
    kumpi: ["suomikiekon-legendat", "liiga"],
    tupla: "sm-liiga",
    linkit: [{ nimi: "Kumpi?: Oma seura", href: "/kumpi/seura" }],
  },
  ajankohtaista: { synttarit: [{ ryhma: "urheilijat", laji: "jaakiekko" }] },
  megavisa: "sm-liiga-megavisa",
  promot: ["kelikamera", "aikamatka", "saaniekka", "kerrostalokyttaaja", "mika-maa"],
  osiot: [
    { slug: "leijonat", otsikko: "Leijonat" },
    { slug: "liigan-kohokohdat" },
    { slug: "derbyt" },
    { slug: "nhl" },
  ],
  henkilot: { otsikko: "Tähdet ja legendat", lajit: ["jaakiekko"] },
  suositukset: [{ visa: "musiikin-sekavisa" }, { visa: "historian-sekavisa" }],
  muualla: {
    otsikko: "Jääkiekkoa muualla",
    linkit: [
      { nimi: "Urheilu", href: "/kokoelma/urheilu" },
      { nimi: "Suomen kaupungit", href: "/kokoelma/kaupungit" },
      { nimi: "Tähdet ja legendat: urheilijat", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-urheilijat" },
    ],
  },
};
