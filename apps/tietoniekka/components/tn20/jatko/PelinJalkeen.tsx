// PELIN JÄLKEEN (ehdotusmalli, kierros 2, Heikki 30.12.2026): sama ehdotusosa jokaisen pelin tuloksen alla. Mitä ehdotetaan, tulee
// pelin aiheesta (lib/suositukset/pelienJatko.ts). Kutsuja antaa tämän pelin selainosalle propsina `jatko`, joka näyttää sen vasta
// tuloksessa. Suspense: pelin aloitus ei odota ehdotuksia.
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import "./jatko.css";
import { Suspense } from "react";
import { Muualla, Visakortti } from "@/components/tn20/runko3/Osat";
import { helsinginPaiva } from "@/lib/aika";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import { haeEhdokkaat, type Korttitiedot } from "@/lib/suositukset/jatko";
import { KUVAVISOJA, valitseJatko } from "@/lib/suositukset/jatkoValinta";
import type { JatkoPeli } from "@/lib/suositukset/pelienJatko";
import type { KaistaEhdokas } from "@/lib/suositukset/pelikaistat";
import { katko } from "@/lib/tavuta";
import Jatkokaista from "./Jatkokaista";
import JatkoValinta from "./JatkoValinta";

const KOKOELMIA = 7;

type Props = { peli: JatkoPeli; /** Mittauksen lähde, oletus <peli>-tulos. */ mitta?: string; /** Kokoelmat linkkeinä lopussa. */ kokoelmat?: boolean };

async function Ehdotukset({ peli, mitta = `${peli.replace(/^(muu|kartta):/, "").replace(":", "-")}-tulos`, kokoelmat = true }: Props) {
  const { iso } = helsinginPaiva();
  const { otsikko, ...e } = await haeEhdokkaat(peli, iso);
  /* Kuvakoot lasketaan rivistä, joka näkyy ennen pelattujen ohitusta. */
  const [aiherivi, paririvi] = laskeRivit([
    { maara: Math.max(1, valitseJatko(e, null).visat.length), otsikko, ryhma: 0 },
    { maara: 1, otsikko: "Päivän visa", ryhma: 1, laskuriton: true }, { maara: KUVAVISOJA, otsikko: "Kuvavisat", ryhma: 1 },
  ]);
  const visa = <T extends Korttitiedot>(v: T, rivi: typeof aiherivi) => ({ id: v.id, kortti: <Visakortti key={v.id} v={v} rivi={rivi} /> });
  const kaista = ({ avain, laji, pelattu, promo }: KaistaEhdokas) => ({ avain, laji, pelattu, kortti: <Jatkokaista key={avain} avain={avain} promo={promo} iso={iso} entry={`${mitta}:${avain}`} /> });
  const suositut = KOKOELMA_KORTIT.filter((k) => k.avoin !== false).sort((a, b) => a.suosio - b.suosio).slice(0, KOKOELMIA);
  return (
    <JatkoValinta
      peli={peli} mitta={mitta} otsikko={katko(otsikko)}
      data={{
        visat: e.visat.map((v) => ({ ...visa(v, aiherivi), kohde: v.kohde, karki: v.karki, teema: v.teema, ryhma: v.ryhma })), paivanVisa: e.paivanVisa && visa(e.paivanVisa, paririvi), suositut: e.suositut.map((v) => visa(v, paririvi)),
        kuvavisat: e.kuvavisat.map((k) => ({ ...visa(k, paririvi), pelattu: k.pelattu })), aihepelit: e.aihepelit.map(kaista), paivanPelit: e.paivanPelit.map(kaista),
      }}
    >
      {kokoelmat && <Muualla otsikko="Kokoelmat" linkit={[...suositut.map(({ nimi, href }) => ({ nimi, href })), { nimi: "Kaikki kokoelmat", href: "/kokoelmat" }]} />}
    </JatkoValinta>
  );
}

export default function PelinJalkeen(p: Props) {
  return <Suspense fallback={null}><Ehdotukset {...p} /></Suspense>;
}
