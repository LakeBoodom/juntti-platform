// SÄÄNIEKAN TULOSSIVUN JATKO (Heikki 23.12.2026): säävisan kysymys ilman kuvaa, päivän toinen kierros tai Eilen Suomessa,
// Aikamatka ja sama "Tänään Tietoniekassa" kuin visasivuilla. Pelin ohjeet ovat vain hubissa.
import VisaAla from "@/components/tn20/visa2/VisaAla";
import Linkkikortti from "@/components/tn20/visa2/Linkkikortti";
import { helsinginPaiva } from "@/lib/aika";
import { AIKAMATKA_POLKU } from "@/lib/aikamatka";
import { paivaNumero } from "@/lib/luonto2/kausi";
import { viimeisinPaiva } from "@/lib/saaniekka/data";
import { PAIVAN_NIMI, SN_EILEN, SN_SIVU, VUORON_NIMI } from "@/lib/saaniekka/nimet";
import { lyhytPvm, tunnus, type Kierros } from "@/lib/saaniekka/saa";
import { visakortit } from "@/lib/visa2/data";
import { KUVAPELIT, tiesitkoNostot } from "@/lib/visa2/koostaja";
import type { Visa2 } from "@/lib/visa2/pilotti";
import SaaJatko from "./SaaJatko";
import { SaaLahteet } from "./SaaOhjeet";

/** Säävisat ja kortin avauskysymys (alku tarkistetaan: jos järjestys vaihtuu, avataan visan 1. kysymyksellä). */
const SAAVISAT: Array<{ slug: string; nro: number; alku: string }> = [
  { slug: "hurjimmat-myrskyt-suomessa", nro: 3, alku: "Kuinka monta metriä sekunnissa" },
  { slug: "maailman-kylmimmat-kolkat", nro: 5, alku: "Missä kunnassa on mitattu Suomen pakkasennätys" },
  { slug: "saa-ja-ilmakeha-taivaan-pikkuprintti", nro: 3, alku: "Laske sekunnit salamasta" },
  { slug: "maailman-kuumimmat-kolkat", nro: 2, alku: "Kuinka monta lämpöastetta" },
  { slug: "revontulet-tiedatko-mista-ne-tulevat", nro: 1, alku: "Mikä on revontulien yleisin" },
  { slug: "maailman-sateisimmat-kolkat", nro: 4, alku: "Mitä norjalaiskaupunkia" },
  { slug: "pohjoisin-ja-etelaisin", nro: 2, alku: "Kuinka monta vuorokautta kaamos" },
];
const TOISET: Visa2["toinen"][] = [
  { jarjesta: "kaupungit-asukasluku", kysymys: "Laita kaupungit suurimmasta pienimpään" }, "kaksi-totta",
  { jarjesta: "jarvet-pinta-ala", kysymys: "Laita järvet suurimmasta pienimpään" },
];

async function saavisat(paiva: number) {
  const alku = paiva % SAAVISAT.length;
  const jono = [...SAAVISAT.slice(alku), ...SAAVISAT.slice(0, alku)];
  const kortit = await Promise.all(jono.map(async (v) => {
    const [k] = await visakortit([v.slug], false, v.nro);
    const kortti = k?.alku.teksti.startsWith(v.alku) ? k : (await visakortit([v.slug]))[0];
    return kortti ? [{ ...kortti, kuva: null }] : [];
  }));
  return kortit.flat();
}

export default async function SaaAla({ kierrokset, ms }: { kierrokset: Kierros[]; ms: number }) {
  const { iso } = helsinginPaiva(), paiva = paivaNumero(iso);
  const [visat, viimeisin, yllatys] = await Promise.all([
    saavisat(paiva).catch(() => []),
    viimeisinPaiva(ms),
    tiesitkoNostot({ slug: "saaniekka", collection: null }, iso, SAAVISAT.map((v) => v.slug)).catch(() => []),
  ]);
  return (
    <>
      <VisaAla
        slug="saaniekka" mitta="saaniekka-tulos"
        asetus={{ kuvapeli: KUVAPELIT[paiva % KUVAPELIT.length], toinen: TOISET[paiva % TOISET.length], yllatys }}
        aihe={{
          otsikko: "Lisää säästä", visat,
          pino: (
            <>
              <SaaJatko
                kierrokset={kierrokset.map((k) => ({ tunnus: tunnus(k), nimi: VUORON_NIMI[k.slotti], pvm: lyhytPvm(k.pvm), href: `${SN_SIVU}?kierros=${tunnus(k)}` }))}
                eilen={{ nimi: PAIVAN_NIMI, pvm: lyhytPvm(viimeisin), href: SN_EILEN }}
              />
              <Linkkikortti tunnus="Valitse vuosi" nimi="Aikamatka" href={AIKAMATKA_POLKU} kuva="/20/aikamatka/hero-900.webp" cta="Pelaa" entry="saaniekka-tulos:aikamatka" />
            </>
          ),
        }}
      />
      <div className="sn-lahteet"><SaaLahteet /></div>
    </>
  );
}
