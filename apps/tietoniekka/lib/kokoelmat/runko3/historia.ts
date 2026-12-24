// HISTORIA uudella rungolla (Heikki 24.12.2026). Aikakaudet ja vuodet: ../historia.ts.
// Ei Tällä viikolla historiassa -osiota: tietomallin tapahtumilla on vuosi ja kuukausi mutta ei päivää eikä visaa.
import { HISTORIA } from "../historia";
import type { Runko3Asetus } from "./tyypit";

/** Ei aikakausi: osio aikajanan jälkeen ilman sirua. */
const TEEMAT = "historian-teemat";

export const HISTORIA3: Runko3Asetus = {
  kokoelma: HISTORIA,
  aksentti: "#F0B37A",
  koukku: "Sodat, keksinnöt ja käännekohdat, jotka muuttivat maailman.",
  sisaanheitto: "historian-sekavisa",
  pelit: {
    otsikko: "Historiapelit",
    kumpi: ["historia", "suomen-historia"],
    jarjesta: [
      { pakka: "presidentit", kysymys: "Laita presidentit aikajärjestykseen" },
      { pakka: "nostalgia-80-ja-90-luvun-suomi", kysymys: "Mitä tapahtui ensin?" },
    ],
    alypeli: { peli: "rakenna-rivi", aihe: "paaministerit" },
    tupla: "historia",
  },
  ajankohtaista: {},
  aikajana: HISTORIA.sections.map((s) => s.slug).filter((s) => s !== TEEMAT),
  promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  /* Aikakauden otsikko on sama kuin sirussa. */
  osiot: HISTORIA.sections.map((s) => ({ slug: s.slug, otsikko: s.slug === TEEMAT ? "Historian teemat" : s.chip })),
  juontajat: { src: "/juontajat/molemmat-yllattyvat-800.webp", pos: "50% 45%" },
  suositukset: [{ visa: "kalevala-tunnetko-kansalliseepoksemme" }, { visa: "talvisota-sotaklassikko" }],
  muualla: {
    otsikko: "Historiaa muualla",
    linkit: [
      { nimi: "Aikamatka", href: "/aikamatka" },
      { nimi: "Vaalit ja politiikka", href: "/kokoelma/vaalit" },
      { nimi: "Suomen kaupungit", href: "/kokoelma/kaupungit" },
    ],
  },
};
