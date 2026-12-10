// NOSTALGIA – MUISTOJEN SUOMI (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu ja visojen kuvat").
// Kokoelmaan kuuluu visa, jonka section_tags sisältää "nostalgia" (myös platform juntti, esim. Kummeli). Visa pysyy
// omassa kokoelmassaan; täällä osiot muodostetaan visojen oman kokoelman (quizzes.collection) mukaan. Osio, jossa on
// alle kaksi visaa, yhdistetään viimeiseksi osioksi "Lisää muistoja". Tuotannossa sivu on 404, kunnes Heikki julkaisee
// (lib/nostalgiaJulkaisu.ts). Pelit: app/(tn20)/kokoelma/nostalgia/page.tsx (ei heropromoa, Heikki 9.12.2026).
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
  /* Herokuva: Heikin teettämä AI-kollaasi nostalgisista esineistä (9.12.2026). Lavea kuva, keskikohta mobiilin
     150 px:n kaistalle: televisio, levysoitin ja seteli. */
  hero: { image: "/20/nostalgia/hero.webp", focalX: 0.42, focalY: 0.55, alt: "Puhelin, televisio, levysoitin, kasetit, markkaseteli ja valokuva-albumi senkin päällä" },
  cta: "suosituin",
  /* Heikki 10.12.2026: henkilövisa ei ole hyvä intro → ensikävijän nappi aina Markka-ajan Suomeen. */
  ctaVisa: "markka-ajan-suomi",
  osiotNimi: "Osiot",
  sections: [
    /* Heikki 9.12.2026: arjen visat ensimmäiseksi (sivuston helmet), käsin järjestettynä; vuosikymmenvisat perään.
       10.12.2026: nimi "Näin me elimme" ja Pikku Kakkonen (tv-kokoelman visa) tähän osioon mainosklassikoiden jälkeen. */
    {
      slug: "nostalgia-arki", title: "Näin me elimme", tagit: T, kokoelmat: ["historia"],
      visat: ["pikku-kakkonen-ja-lapsuuden-tv"],
      jarjestys: [
        "kadonnut-suomi-arjen-muistot", "kekkosen-suomi-kylma-sota-idansuhteet", "lapsuuden-herkut", "markka-ajan-suomi",
        "suomi-ennen-vanhaan-arjen-historia", "suomalaiset-mainosklassikot", "pikku-kakkonen-ja-lapsuuden-tv",
        "suomi-1980-luvulla", "90-luvun-suomi-arki-ja-ilmiot",
      ],
    },
    { slug: "nostalgia-tv", title: "Tv ja viihde", tagit: T, kokoelmat: ["tv"], pois: ["pikku-kakkonen-ja-lapsuuden-tv"] },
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
