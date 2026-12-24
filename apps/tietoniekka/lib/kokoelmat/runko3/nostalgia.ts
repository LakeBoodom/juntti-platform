// NOSTALGIA uudella rungolla (aalto 1, 24.12.2026). Tunnusosa: vuosikymmenvalitsin heti sisäänheiton alla
// (components/tn20/runko3/Vuosikymmenvalitsin.tsx), vuosikymmenet Aikamatkan pelattavista vuosista.
import { AIKAMATKA_POLKU } from "@/lib/aikamatka";
import { NOSTALGIA_ALKU, NOSTALGIA_LOPPU } from "@/lib/nostalgiaPelit";
import { NOSTALGIA } from "../nostalgia";
import type { Runko3Asetus } from "./tyypit";
import { PROMOT, jarjestaKortit, osiot } from "./yhteiset";

/** Muistojen Suomen vuodet: sama rajaus kuin nostalgiapeleissä. */
export const NOSTALGIA_VUODET = { alku: NOSTALGIA_ALKU, loppu: NOSTALGIA_LOPPU };

export const NOSTALGIA3: Runko3Asetus = {
  kokoelma: NOSTALGIA,
  aksentti: NOSTALGIA.accent,
  koukku: "Arki ennen älypuhelimia. Kuinka paljon muistat?",
  sisaanheitto: "nostalgiavisa-80-ja-90-luku",
  pelit: {
    otsikko: "Pelaa muistoilla",
    kortit: [{ laji: "kumpi", teema: "nostalgia" }, ...jarjestaKortit("nostalgia"), { laji: "aly", peli: "rakenna-rivi", aihe: "muistojen-suomi" }],
  },
  ajankohtaista: { aikamatka: NOSTALGIA_VUODET },
  promot: PROMOT,
  osiot: osiot(NOSTALGIA),
  muualla: {
    otsikko: "Nostalgiaa muualla",
    linkit: [
      { nimi: "Aikamatka", href: AIKAMATKA_POLKU },
      { nimi: "TV ja suoratoisto", href: "/kokoelma/tv" },
      { nimi: "Musiikki", href: "/kokoelma/musiikki" },
    ],
  },
};
