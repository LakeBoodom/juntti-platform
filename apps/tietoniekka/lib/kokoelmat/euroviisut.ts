// EUROVIISUT (runko vaihe 2, 19.10.2026; CC-brief 28.11.2026) — kokoelma pelkästä asetuksesta: ei sivukohtaista
// komponenttia, ei V4-tunnusosaa (sijoitusnauha pois, Heikki 8.12.2026). Visat tulevat osioihin tagista
// (section_tags euroviisut-*). Sivu avautuu tuotannossa, kun julkaistuja visoja on ≥ 3 (EUROVIISUT_AUKI);
// esikatselussa se näkyy aina, luonnosvisat mukaan lukien (lib/kokoelmat/luonnokset.ts).
import type { Kokoelma } from "./tyypit";
import { musiikkiImg } from "@/lib/musiikki";

export const EUROVIISUT_AUKI = 3;
/** Julkaisukytkin (28.11.2026): artistiosion julkaistut henkilövisat täyttäisivät ≥ 3 -rajan heti, joten tuotanto
 *  avautuu vasta kytkimellä (lib/euroviisutJulkaisu.ts, sama kytkin Kumpi? Euroviisuilla). Esikatselu näyttää sivun aina. */
export { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";

/** Laskurit heroon (Heikki 28.11.2026): päivät UMK-finaaliin ja Euroviisujen finaaliin. Päivitä joka syksy, kun Yle ja
 *  EBU julkistavat päivät. Lähteet: yle.fi/a/20-10009660 (UMK27 20.2.2027 Tampere), eurovision.com (Burgas, finaali 15.5.2027). */
export const EUROVIISU_LASKURIT = [
  { avain: "umk", teksti: "UMK-finaaliin", tanaan: "Tänään on UMK-finaali", pvm: { y: 2027, m: 2, d: 20 }, vkp: "la" },
  { avain: "esc", teksti: "Euroviisujen finaaliin", tanaan: "Tänään on Euroviisujen finaali", pvm: { y: 2027, m: 5, d: 15 }, vkp: "la" },
] as const;

/** Kisakausi: kokoelmasivun lähtölaskenta kysymyksen yllä näkyy tästä päivästä finaaliin. null = ei näy. Heikki antaa päivän. */
export const VIISUKAUSI: { alku: string } | null = null;

export const EUROVIISUT: Kokoelma = {
  slug: "euroviisut",
  nimi: "Euroviisut",
  eyebrow: "",
  /* H1 versio A (brief 28.11.); versio B esikatselussa ?h1=b, Heikki valitsee. */
  title: "Euroviisuissa kaikki ovat tuomareita. ",
  highlight: "Entä kun kysytään?",
  h1B: { title: "Douze points vai ", highlight: "nolla pistettä?" },
  /* Ei saa paljastaa visojen vastauksia (Waterloo ja Cha Cha Cha ovat vain kysymysteksteissä). Älä lisää sanoja
     Hallelujah, Brighton, Måneskin, Loreen, Lena tai Malta. */
  ingress:
    "Waterloosta Cha Cha Chahan – Euroviisujen historiassa on voittoja, nollapisteitä ja ihmeitä, joita kukaan ei olisi uskonut. Muistatko, miten Suomen kävi, ketkä voittivat ja mitä UMK:ssa oikeasti tapahtui?",
  accent: "#FB7185",
  /* Herokuva: oikea Euroviisukuva (Heikki 28.11.2026, ei Laura ja Mikko -kuvitusta): Baselin 2025 lava, CC0. */
  hero: { image: "/20/euroviisut/hero.webp", focalX: 0.5, focalY: 0.45, alt: "Euroviisujen lava valoineen Baselissa 2025" },
  cta: "suosituin",
  osiotNimi: "Osiot",
  /* Heikki 8.12.2026: yksi osio neljälle Euroviisuvisalle (Suomi ja UMK + historia), sitten pelit, sitten artistit
     (myös ulkomaiset: Carola). Ei osionappeja, ei heron Pelaa-nappia. */
  sections: [
    {
      slug: "euroviisut-suomi-umk", title: "Suomi, UMK ja historia", tagit: ["euroviisut-suomi-umk", "euroviisut-historia"],
      pois: ["carola-ruotsin-euroviisupriima"],
      jarjestys: ["suomi-euroviisuissa", "umk-uuden-musiikin-kilpailu", "euroviisut-kautta-aikojen", "euroviisut-tosifaneille"],
    },
    {
      slug: "euroviisut-artistit", title: "Artistit Euroviisuissa", visat: ["carola-ruotsin-euroviisupriima"],
      jarjestys: ["kaarija-euroopan-valloittanut-villi-kortti", "lordi-hirviot-haltuun", "carola-ruotsin-euroviisupriima", "krista-siegfrids-euroviisuista-tv-ruutuun"],
    },
  ],
  /* Heikki 8.12.2026 (CD "pelimuotojen bannerit"): eyebrow pois, heron kuvaan Mikä maa? -promo, pelit bannereina
     (sivu app/(tn20)/kokoelma/euroviisut/page.tsx). Heikki 8.12.2026 myöhemmin: heron määrärivi ja sijoitusnauha pois
     (sivulla on tarpeeksi; nauhaa voi harkita myöhemmin uudelleen). */
  heroCtaPois: true,
  pelitOsionJalkeen: 1,
  pelitOtsikko: "Euroviisupelit",
  related: ["musiikki", "tv", "tunnetut-henkilot"],
  mastery: { name: "Viisuniekka", icon: "viisut" },
  haku: { sectionTags: true },
  luonnoksetEsikatselussa: true,
  /* Henkilövisoilta puuttuu oma yläkuva → kortille henkilön kuva (celebrities.image_url), kuten Tunnetuissa henkilöissä. */
  henkilokuvaVaraksi: true,
  korttikuva: (slug) => musiikkiImg(slug),
};
