// SUOMEN KAUPUNGIT uudella rungolla (aalto 2, Heikki 24.12.2026). Osiot = maakunnat (quizzes.section_tags). Kaupunkivisan
// kortti vie kaupunkisivulle; visa, jolla ei ole kaupunkisivua (tunturit), alkaa kortista.
import { haeKaupunkilista, KAUPUNGIT_LISTA, kaupunkiHref, nayttaaJulkaisemattomat } from "@/lib/kaupunkisivu";
import { KAUPUNGIT } from "@/lib/kaupungit";
import { KAUPUNGIT_KOKOELMA } from "../kaupungit";
import type { Runko3Asetus } from "./tyypit";

async function kaupunkikortit() {
  const kaupungit = await haeKaupunkilista(nayttaaJulkaisemattomat());
  return new Map(kaupungit.flatMap((k) => (k.kaupunkivisa_quiz_id ? [[k.kaupunkivisa_quiz_id, { nimi: k.korttinimi?.trim() || k.nimi, href: kaupunkiHref(k.slug) }]] : [])));
}

/** Haun pikalinkit: isoimmat keskukset. */
const PIKALINKIT = ["helsinki", "tampere", "turku", "oulu"].flatMap((id) => KAUPUNGIT.filter((k) => k.id === id));

export const KAUPUNGIT3: Runko3Asetus = {
  kokoelma: KAUPUNGIT_KOKOELMA,
  kortit: kaupunkikortit,
  aksentti: "#FFA36B",
  koukku: "Tiedät, missä asut. Tunnetko naapurikaupungin?",
  /* Kokoelman pelatuin visa 24.12.2026. */
  sisaanheitto: "oulu-tervan-tuoksua-merikosken-kohinaa",
  haku: {
    nimi: "Etsi kaupunki",
    mista: "visat",
    linkit: [...PIKALINKIT.map((k) => ({ nimi: k.name, href: kaupunkiHref(k.id) })), { nimi: "Kaikki kaupungit", href: KAUPUNGIT_LISTA }],
  },
  pelit: {
    otsikko: "Kaupunkipelit",
    kuvakortit: ["kuntaliitos"],
    kumpi: ["suomi"],
    tupla: "suomen-kaupungit",
    linkit: [{ nimi: "Megavisa: Suomen kaupungit", href: "/peli?mega=suomen-kaupungit-mega" }],
  },
  ajankohtaista: {},
  /* Kelikameralla on hyväksytty muoto vain promona, ei pelikorttina. */
  promot: ["kelikamera", "saaniekka", "aikamatka", "kerrostalokyttaaja"],
  osiot: [],
  suositukset: [{ visa: "maantiedon-sekavisa" }, { visa: "historian-sekavisa" }],
  muualla: {
    otsikko: "Kaupunkeja muualla",
    linkit: [
      { nimi: "Maantieto", href: "/kokoelma/matkakohteet" },
      { nimi: "Jääkiekko", href: "/kokoelma/jaakiekko" },
      { nimi: "Tähdet ja legendat", href: "/kokoelma/tunnetut-henkilot" },
    ],
  },
};
