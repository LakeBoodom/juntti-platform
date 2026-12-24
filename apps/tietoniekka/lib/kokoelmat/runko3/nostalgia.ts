// NOSTALGIA uudella rungolla (aalto 1, Heikki 24.12.2026). Sisäänheittovisalla ei ole nostalgia-tagia: se haetaan slugilla.
import { NOSTALGIA_ALKU, NOSTALGIA_LOPPU } from "@/lib/nostalgiaPelit";
import { NOSTALGIA } from "../nostalgia";
import type { Runko3Asetus } from "./tyypit";

/** Samat vuodet kuin nostalgiapeleissä. */
const VALI = { alku: NOSTALGIA_ALKU, loppu: NOSTALGIA_LOPPU };

export const NOSTALGIA3: Runko3Asetus = {
  kokoelma: NOSTALGIA,
  aksentti: "#F0A24B",
  koukku: "Arki ennen älypuhelimia. Kuinka paljon muistat?",
  sisaanheitto: "nostalgiavisa-80-ja-90-luku",
  pelit: {
    otsikko: "Nostalgiapelit",
    kumpi: ["nostalgia"],
    jarjesta: ["nostalgia-tv-sarjat", "nostalgia-80-ja-90-luvun-suomi", "nostalgia-suomen-euroviisut"],
    alypeli: { peli: "rakenna-rivi", aihe: "muistojen-suomi" },
  },
  ajankohtaista: { aikamatka: VALI },
  vuosikymmenet: VALI,
  /* Ei Aikamatkaa: se on sivulla jo vuosikymmenvalitsimena ja päivän vuotena. */
  promot: ["kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [],
  suositukset: [{ visa: "suomen-suurpedot-visa-tunnetko-huippupedot" }, { visa: "suomalaisen-kirjallisuuden-klassikot" }],
  muualla: {
    otsikko: "Nostalgiaa muualla",
    linkit: [
      { nimi: "Euroviisut", href: "/kokoelma/euroviisut" },
      { nimi: "TV ja suoratoisto", href: "/kokoelma/tv" },
      { nimi: "Historia", href: "/kokoelma/historia" },
    ],
  },
};
