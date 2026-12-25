// EUROVIISUT uudella rungolla (aalto 3, Heikki 25.12.2026). Tunnusosa on Suomen sijoitusnauha. Päivät tulevat kokoelman
// asetuksesta (EUROVIISU_LASKURIT ja VIISUKAUSI, lib/kokoelmat/euroviisut.ts).
import { kaksiTotta } from "@/lib/luontopelit";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import { EUROVIISU_LASKURIT, EUROVIISUT, VIISUKAUSI } from "../euroviisut";
import { haeNauha, type NauhaVuosi } from "../euroviisutNauha";
import type { Runko3Asetus, Sijoitus } from "./tyypit";

/** Tätä paremmat sijat korostetaan, voitto erikseen. */
const KARKI = 5;
/** Samannimiset eri artistit: vuoden 1991 Kaija (Kärkinen) ei ole Kaija Koo. */
const ERI_ARTISTI: Record<string, string> = { Kaija: "kaija-koo" };

const slugiksi = (nimi: string) => nimi.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");

/** Vuoden visat: edustajan oma visa, sitten vuosikymmenen visa (kun se julkaistaan). */
function vuodenVisat(v: NauhaVuosi, slugit: string[]): string[] {
  if (v.tila === "poissa" || v.tila === "peruttu") return [];
  const eri = ERI_ARTISTI[v.esittaja];
  return [
    ...slugit.filter((s) => s.startsWith(`${slugiksi(v.esittaja)}-`) && !(eri && s.startsWith(eri))),
    `suomi-euroviisuissa-${Math.floor(v.vuosi / 10) * 10}-luvulla`,
  ];
}

function sijoitus(v: NauhaVuosi, slugit: string[]): Sijoitus {
  const visat = vuodenVisat(v, slugit);
  switch (v.tila) {
    case "finaali":
      return { vuosi: v.vuosi, arvo: `${v.sija}.`, taso: v.sija === 1 ? "voitto" : v.sija <= KARKI ? "karki" : undefined, kuvaus: `${v.vuosi}: ${v.sija}. sija, ${v.esittaja}`, visat };
    case "semi":
      return { vuosi: v.vuosi, arvo: "–", taso: "poissa", kuvaus: `${v.vuosi}: ei finaalissa, ${v.esittaja}`, visat };
    case "peruttu":
      return { vuosi: v.vuosi, arvo: "Peruttu", taso: "poissa", kuvaus: `${v.vuosi}: kilpailu peruttiin`, visat };
    case "poissa":
      return { vuosi: v.vuosi, arvo: "–", taso: "poissa", kuvaus: `${v.vuosi}: Suomi ei osallistunut`, visat };
  }
}

const paiva = ({ y, m, d }: { y: number; m: number; d: number }) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const [umk, finaali] = EUROVIISU_LASKURIT;

export async function euroviisut3(iso: string): Promise<Runko3Asetus> {
  const kaksi = await kaksiTotta(paivaIndeksi(iso), "euroviisut");
  /* Kaudella laskuri näyttää seuraavan päivän: ensin UMK-finaali, sitten Euroviisujen finaali. */
  const seuraava = paiva(umk.pvm) >= iso ? umk : finaali;
  return {
    kokoelma: EUROVIISUT,
    aksentti: "#FB7185",
    koukku: "Lordista Käärijään. Kuinka hyvin tunnet Euroviisut?",
    laskuri: VIISUKAUSI ? { alku: VIISUKAUSI.alku, pvm: paiva(seuraava.pvm), teksti: seuraava.teksti, tanaan: seuraava.tanaan } : undefined,
    sisaanheitto: "euroviisujen-sekavisa",
    pelit: {
      otsikko: "Viisupelit",
      haasteet: kaksi ? [kaksi] : [],
      kuvakortit: [{ slug: "mika-maa", href: EV_SIVU }],
      kumpi: ["euroviisut"],
      linkit: [
        { nimi: "Järjestä: Suomen edustajat", href: "/peli/jarjesta/euroviisut-suomen-edustajat" },
        { nimi: "Järjestä: Voittajat", href: "/peli/jarjesta/euroviisut-voittajat" },
      ],
    },
    ajankohtaista: {
      laskennat: [
        { pvm: paiva(umk.pvm), teksti: "UMK-finaaliin: tunnetko kilpailun?", tanaan: "UMK-finaali: tunnetko kilpailun?", href: "/visa/umk-uuden-musiikin-kilpailu?aloita=1" },
        { pvm: paiva(finaali.pvm), teksti: "Euroviisujen finaaliin: miten Suomi on pärjännyt?", tanaan: "Euroviisujen finaali: miten Suomi on pärjännyt?", href: "/visa/suomi-euroviisuissa?aloita=1" },
      ],
    },
    sijoitukset: { nimi: "Suomen sijoitukset vuosittain", hae: async (slugit) => (await haeNauha()).map((v) => sijoitus(v, slugit)).reverse() },
    promot: ["aikamatka", "kelikamera", "saaniekka", "kerrostalokyttaaja"],
    osiot: [],
    suositukset: [{ visa: "musiikin-sekavisa" }, { visa: "historian-sekavisa" }],
    muualla: {
      otsikko: "Musiikkia muualla",
      linkit: [
        { nimi: "Musiikki", href: "/kokoelma/musiikki" },
        { nimi: "Tähdet ja legendat: artistit", href: "/kokoelma/tunnetut-henkilot#osio-henkilot-muusikot" },
        { nimi: "Nostalgia", href: "/kokoelma/nostalgia" },
      ],
    },
  };
}
