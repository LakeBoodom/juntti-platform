// SÄÄNIEKAN TULOSSIVUN JATKO (Heikki 23.12.2026): säävisan kysymys ilman kuvaa, päivän toinen kierros (jos pelaamatta),
// Aikamatka ja sama "Tänään Tietoniekassa" kuin visasivuilla. Pelin ohjeet ovat vain hubissa.
// Eilen Suomessa ei ole ehdotuksena, koska siellä ei ole pelattavaa (Heikki 29.12.2026). Tietokoneella kaikki ehdotukset ovat koko
// leveydellä: linkkikorttien tilalla yhteinen pelipromo.
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import VisaAla, { omatPromot } from "@/components/tn20/visa2/VisaAla";
import Linkkikortti from "@/components/tn20/visa2/Linkkikortti";
import { helsinginPaiva } from "@/lib/aika";
import { AIKAMATKA_POLKU } from "@/lib/aikamatka";
import { paivaNumero } from "@/lib/luonto2/kausi";
import { sopivat } from "@/lib/kokoelmat/runko3/promot";
import { omaPromo } from "@/lib/promo/data";
import { kierroksenNosto } from "@/lib/saaniekka/data";
import { SN_SIVU, VUORON_NIMI } from "@/lib/saaniekka/nimet";
import { lyhytPvm, tunnus, type Kierros } from "@/lib/saaniekka/saa";
import { vuoroVisat, type VuoroVisa } from "@/lib/visa2/data";
import { KUVAPELIT, tiesitkoNostot } from "@/lib/visa2/koostaja";
import type { Visa2 } from "@/lib/visa2/pilotti";
import SaaJatko from "./SaaJatko";
import { SaaLahteet } from "./SaaOhjeet";

/** Säävisat ja kortin avauskysymys. */
const SAAVISAT: VuoroVisa[] = [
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

export default async function SaaAla({ kierrokset, ms }: { kierrokset: Kierros[]; ms: number }) {
  const { iso } = helsinginPaiva(), paiva = paivaNumero(iso);
  const osoite = (k: Kierros) => `${SN_SIVU}?kierros=${tunnus(k)}`;
  const [saaniekka] = sopivat({ promot: ["saaniekka"], pelit: { otsikko: "" } });
  const [visat, promot, [aikamatka], yllatys] = await Promise.all([
    vuoroVisat(SAAVISAT, paiva).catch(() => []),
    /* Kierroksen promo on sama kuin kokoelmasivuilla, mutta avaa juuri sen kierroksen. */
    Promise.all(kierrokset.map(async (k) => omaPromo(saaniekka, { saaniekka: await kierroksenNosto(k, ms, osoite(k)), kelikamera: null }, iso).catch(() => null))),
    omatPromot(["aikamatka"], iso),
    tiesitkoNostot({ slug: "saaniekka", collection: null }, iso, SAAVISAT.map((v) => v.slug)).catch(() => []),
  ]);
  const jatkot = kierrokset.map((k, i) => ({ tunnus: tunnus(k), nimi: VUORON_NIMI[k.slotti], pvm: lyhytPvm(k.pvm), href: osoite(k), promo: promot[i] }));
  return (
    <>
      <VisaAla
        slug="saaniekka" mitta="saaniekka-tulos"
        asetus={{ kuvapeli: KUVAPELIT[paiva % KUVAPELIT.length], toinen: TOISET[paiva % TOISET.length], yllatys }}
        aihe={{
          otsikko: "Lisää säästä", visat,
          pino: (
            <>
              <SaaJatko kierrokset={jatkot} />
              <Linkkikortti tunnus="Valitse vuosi" nimi="Aikamatka" href={AIKAMATKA_POLKU} kuva="/20/aikamatka/hero-900.webp" cta="Pelaa" entry="saaniekka-tulos:aikamatka" />
            </>
          ),
          levea: (
            <>
              <SaaJatko kierrokset={jatkot} levea />
              {aikamatka && <div className="vs2-levea"><Pelipromo promo={aikamatka} entry="saaniekka-tulos:aikamatka" /></div>}
            </>
          ),
        }}
      />
      <div className="sn-lahteet"><SaaLahteet /></div>
    </>
  );
}
