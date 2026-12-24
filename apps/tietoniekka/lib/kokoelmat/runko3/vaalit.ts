// VAALIT JA POLITIIKKA uudella rungolla (aalto 2, Heikki 24.12.2026). Sivu on eduskuntavaalien teemassa. Teema vaihtuu
// tästä: koukku, laskuri ja sisäänheitto. Puolueet ja ehdokkaat esitetään samalla tavalla, eikä yksittäistä puoluetta nosteta.
import { HUB_HREF } from "@/lib/jarjesta/hub";
import { haeVaalitHub, VAALIPAIVA } from "@/lib/vaalit/data";
import { VAALIT, vaalitKohteet } from "../vaalit";
import type { Runko3Asetus } from "./tyypit";

const { y, m, d } = VAALIPAIVA;

export const VAALIT3: Runko3Asetus = {
  kokoelma: VAALIT,
  kohteet: async () => vaalitKohteet(await haeVaalitHub()),
  aksentti: "#7DB0FF",
  koukku: "Kuinka hyvin tunnet eduskuntavaalit?",
  laskuri: { pvm: new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10), teksti: `eduskuntavaaleihin ${d}.${m}.${y}`, tanaan: "Tänään äänestetään eduskuntavaaleissa" },
  sisaanheitto: "eduskuntavaalit-perusasiat-visa",
  pelit: {
    otsikko: "Vaalipelit",
    kuvakortit: ["vaalipiiriketju"],
    kumpi: ["politiikka"],
    /* Kaksi totta ja yksi tarua lisätään tähän, kun sen sisältö on valmis. */
    /* Kortin kuvituksessa on presidentit, joten kortti avaa saman pakan. Muut pakat ovat linkin takana. */
    jarjesta: ["presidentit"],
    kaikki: { nimi: "Kaikki Järjestä-pelit", href: HUB_HREF },
  },
  ajankohtaista: { synttarit: [{ ryhma: "poliitikot" }] },
  promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
  osiot: [
    { slug: "vaalit-eduskunta" },
    { slug: "vaalit-historia" },
    { slug: "kasvot-puoluejohtajat", henkilot: true },
    { slug: "kasvot-paaministerit", henkilot: true },
    { slug: "kasvot-presidentit", henkilot: true },
  ],
  suositukset: [{ visa: "markka-ajan-suomi" }, { visa: "tieteen-sekavisa" }],
  muualla: {
    otsikko: "Politiikkaa muualla",
    linkit: [
      { nimi: "Historia", href: "/kokoelma/historia" },
      { nimi: "Tähdet ja legendat: poliitikot", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-poliitikot" },
      { nimi: "Suomen kaupungit", href: "/kokoelma/kaupungit" },
    ],
  },
};
