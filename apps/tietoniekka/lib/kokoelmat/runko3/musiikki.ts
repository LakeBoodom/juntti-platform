// MUSIIKKI uudella rungolla (pilotti 24.12.2026, vain esikatselussa: app/(tn20)/kokoelma/musiikki/page.tsx).
import { JOULUKAUSI } from "@/lib/jouluJulkaisu";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/nimet";
import { EUROVIISU_LASKURIT } from "../euroviisut";
import { MUSIIKKI } from "../musiikki";
import type { Runko3Asetus } from "./tyypit";

const umk = EUROVIISU_LASKURIT.find((l) => l.avain === "umk")!.pvm;
const kaksi = (n: number) => String(n).padStart(2, "0");

export const MUSIIKKI3: Runko3Asetus = {
  kokoelma: MUSIIKKI,
  aksentti: "#FF6FAE",
  koukku: "Osaat laulaa mukana. Tiedätkö myös, kuka laulaa?",
  /* Paikanpitäjä: Musiikin helppo sekavisa kirjoitetaan erikseen. Vaihda tähän sen slug. */
  sisaanheitto: "suomirock-80-luvulla",
  pelit: {
    otsikko: "Pelaa musiikilla",
    kumpi: "musiikki",
    jarjesta: { pakka: "euroviisut-voittajat", kysymys: "Laita Euroviisujen voittajat vanhimmasta uusimpaan" },
    tupla: "musiikki",
  },
  ajankohtaista: {
    synttarit: ["muusikot"],
    laskennat: [{ pvm: `${umk.y}-${kaksi(umk.m)}-${kaksi(umk.d)}`, teksti: "UMK-finaaliin: lämmittele Euroviisuilla", tanaan: "UMK-finaali: lämmittele Euroviisuilla", href: "/kokoelma/euroviisut" }],
    kaudet: [{ kausi: { alku: JOULUKAUSI.alku, loppu: "2027-01-06" }, merkki: "Joulu", teksti: "Tunnetko joululaulut?", href: "/peli/jarjesta/joululaulut?aloita=1" }],
  },
  promot: ["aikamatka", "kerrostalokyttaaja", "mika-maa", "kelikamera"],
  osiot: [
    { slug: "suomipop" },
    /* Osiossa on myös iskelmää (Kari Tapio, Katri Helena), siksi ei pelkkä Suomirock. */
    { slug: "suomirock", otsikko: "Suomirock ja klassikot" },
    { slug: "pop-supertahdet" },
    { slug: "suomirap" },
    { slug: "rap-hiphop" },
    { slug: "musiikki-ilmiot" },
  ],
  /* Suunnitelman Kummeli on juntti-alustan visa, jota ei voi nostaa kortiksi → Putous. */
  suositukset: [
    { merkki: "Karttapeli", vari: "#5CC8FF", nimi: SN_NIMI, href: SN_SIVU, kuva: "/20/saaniekka/hero-800.webp" },
    { visa: "putous-visa-tunnetko-sketsisuosikin" },
    { visa: "suomen-suurpedot-visa-tunnetko-huippupedot" },
  ],
  muualla: {
    otsikko: "Musiikkia muualla",
    linkit: [
      { nimi: "Euroviisut", href: "/kokoelma/euroviisut" },
      { nimi: "Nostalgia: musiikki", href: "/kokoelma/nostalgia#osio-nostalgia-musiikki" },
      { nimi: "Tähdet ja legendat: artistit", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-muusikot" },
    ],
  },
};
