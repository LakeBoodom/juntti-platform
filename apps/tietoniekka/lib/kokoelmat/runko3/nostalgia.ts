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
    jarjesta: [
      { pakka: "nostalgia-tv-sarjat", kysymys: "Mikä tv-sarja alkoi ensin?" },
      { pakka: "nostalgia-80-ja-90-luvun-suomi", kysymys: "Mitä tapahtui ensin?" },
      { pakka: "nostalgia-suomen-euroviisut", kysymys: "Mikä viisu kuultiin ensin?" },
    ],
    alypeli: { peli: "rakenna-rivi", aihe: "muistojen-suomi" },
  },
  ajankohtaista: { aikamatka: VALI },
  vuosikymmenet: VALI,
  /* Ei Aikamatkaa: se on sivulla jo vuosikymmenvalitsimena ja päivän vuotena. */
  promot: ["kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [],
  juontajat: { src: "/20/aikamatka/hero-900.webp", pos: "45% 50%" },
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
