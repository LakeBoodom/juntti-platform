// VAALIT JA POLITIIKKA uudella rungolla (aalto 2, Heikki 24.12.2026). Sivu on eduskuntavaalien teemassa. Teema vaihtuu
// tästä: koukku, laskuri ja sisäänheitto. Puolueet ja ehdokkaat esitetään samalla tavalla, eikä yksittäistä puoluetta nosteta.
import { HUB_HREF } from "@/lib/jarjesta/hub";
import { haeVaalitHub, VAALIPAIVA } from "@/lib/vaalit/data";
import { VPK_NIMI, VPK_SIVU } from "@/lib/vaalipiiriketju";
import { VAALIT, vaalitKohteet } from "../vaalit";
import type { Runko3Asetus } from "./tyypit";

const { y, m, d } = VAALIPAIVA;

export const VAALIT3: Runko3Asetus = {
  kokoelma: VAALIT,
  kohteet: async () => vaalitKohteet(await haeVaalitHub()),
  aksentti: "#7DB0FF",
  koukku: "Kuinka hyvin tunnet eduskuntavaalit?",
  laskuri: { pvm: new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10), teksti: `eduskuntavaaleihin ${d}.${m}.${y}`, tanaan: "Tänään äänestetään eduskuntavaaleissa" },
  /* PAIKANPITÄJÄ: vaihdetaan vaalien uuteen helppoon visaan, kun se on kannassa (ennen mergeä). */
  sisaanheitto: "vaalikopissa-tunnetko-suomalaisen-vaalitavan",
  pelit: {
    otsikko: "Vaalipelit",
    omat: [{ laji: VPK_NIMI, kysymys: "Kulje vaalipiiristä toiseen kansanedustaja kerrallaan", href: VPK_SIVU }],
    kumpi: ["politiikka"],
    /* Kaksi totta ja yksi tarua lisätään tähän, kun sen sisältö on valmis. */
    jarjesta: [
      { pakka: "paaministerit", kysymys: "Laita pääministerit aikajärjestykseen" },
      { pakka: "presidentit", kysymys: "Laita presidentit aikajärjestykseen" },
      { pakka: "eduskunta-pisimpaan", kysymys: "Kuka on ollut pisimpään eduskunnassa?" },
      { pakka: "puolueet-ika", kysymys: "Laita puolueet vanhimmasta nuorimpaan" },
    ],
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
  juontajat: { src: "/juontajat/molemmat-eri-mielta-800.webp", pos: "50% 35%" },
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
