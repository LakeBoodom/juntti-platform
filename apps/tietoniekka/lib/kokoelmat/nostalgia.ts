// NOSTALGIA – MUISTOJEN SUOMI (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu ja visojen kuvat").
// Kokoelmaan kuuluu visa, jonka section_tags sisältää "nostalgia" (myös platform juntti, esim. Kummeli). Visa pysyy
// omassa kokoelmassaan; täällä osiot muodostetaan visojen oman kokoelman (quizzes.collection) mukaan. Osio, jossa on
// alle kaksi visaa, yhdistetään viimeiseksi osioksi "Lisää muistoja". Tuotannossa sivu on 404, kunnes Heikki julkaisee
// (lib/nostalgiaJulkaisu.ts). Pelit ja heron Aikamatka-promo: app/(tn20)/kokoelma/nostalgia/page.tsx.
import type { Kokoelma } from "./tyypit";
import { visanKorttikuva } from "./visanKorttikuva";
import { nostalgiaKorttikuva } from "@/lib/nostalgiaKuvat";
import { NOSTALGIA_TAGI } from "@/lib/nostalgiaJulkaisu";

const T = [NOSTALGIA_TAGI];

export const NOSTALGIA: Kokoelma = {
  slug: "nostalgia",
  nimi: "Nostalgia",
  eyebrow: "Muistojen Suomi · visat ja pelit",
  title: "Näitä et ole unohtanut. ",
  highlight: "Vai oletko sittenkin?",
  /* Ei saa paljastaa visojen vastauksia (tarkistettu kannasta 9.12.2026). Älä lisää sanoja Sony, disketti, Makuuni,
     digiboksi, Merita, Elisa, Valio, Raider, Kössi tai Southfork. */
  ingress:
    "Kummeli ja Kotikatu, kasetit ja markat, Pikku Kakkonen ja lauantai-illan visailut. Testaa, kuinka paljon sinulle jäi mieleen Suomesta, jonka muistat.",
  accent: "#F0A24B",
  /* Herokuva puuttuu (Heikki teettää, 9.12.2026: ehkä AI-kollaasi nostalgisista esineistä) → raidallinen paikka. */
  hero: { image: "", alt: "" },
  cta: "suosituin",
  osiotNimi: "Osiot",
  sections: [
    { slug: "nostalgia-tv", title: "Tv ja viihde", tagit: T, kokoelmat: ["tv"] },
    { slug: "nostalgia-arki", title: "Arki ja aikakaudet", tagit: T, kokoelmat: ["historia"] },
    { slug: "nostalgia-musiikki", title: "Musiikki", tagit: T, kokoelmat: ["musiikki"] },
    { slug: "nostalgia-tahdet", title: "Tähdet", tagit: T, kokoelmat: ["tunnetut-henkilot"] },
    { slug: "nostalgia-elokuvat", title: "Elokuvat", tagit: T, kokoelmat: ["elokuvat"] },
    { slug: "nostalgia-urheilu", title: "Urheilun kultahetket", tagit: T, kokoelmat: ["urheilu"] },
  ],
  pienetOsiotYhteen: { min: 2, slug: "nostalgia-lisaa", title: "Lisää muistoja" },
  /* Euroviisut-sivun malli (Heikki 9.12.2026): pelit omana osionaan heti ensimmäisen visaosion jälkeen. */
  pelitOsionJalkeen: 1,
  pelitOtsikko: "Nostalgiapelit",
  related: ["tv", "musiikki", "historia"],
  mastery: { name: "Muistoniekka", icon: "nostalgia" },
  haku: { sectionTags: true },
  luonnoksetEsikatselussa: true,
  henkilokuvaVaraksi: true,
  /* Kevyt korttikuva: nostalgiavisojen omat kopiot, muuten visan oman kokoelman korttikuva (sama kuin siellä). */
  korttikuva: (slug) => nostalgiaKorttikuva(slug) ?? visanKorttikuva({ slug }).kuva,
  korttikuvaPos: (slug) => (nostalgiaKorttikuva(slug) ? undefined : visanKorttikuva({ slug }).kuvaPos),
};
