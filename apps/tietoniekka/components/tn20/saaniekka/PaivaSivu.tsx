// EILEN SUOMESSA — päiväsivun näkymä (/saaniekka/eilen ja /saaniekka/<päivä>). Vain päivä, jonka molemmat kierrokset ovat
// päättyneet (lib/saaniekka/data.ts viimeisinPaiva), joten sivu ei paljasta pelissä olevan kierroksen vastauksia.
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import { PAIVAN_NIMI, paivaPolku, SN_HUBI, SN_NIMI, SN_SIVU, VUORON_NIMI } from "@/lib/saaniekka/nimet";
import { lyhytPvm, siirra, type Slotti } from "@/lib/saaniekka/saa";
import { ARKISTO_ALKU, paivaNimi, type Paiva } from "@/lib/saaniekka/paiva";
import PaivanAaripaat from "./PaivanAaripaat";
import PaivaKartta from "./PaivaKartta";
import { SaaLahteet } from "./SaaOhjeet";
import "@/components/tn20/korttirivi/hub.css";
import "@/app/(tn20)/peli/saaniekka/saaniekka.css";
import "./hubi.css";

export default function PaivaSivu({ paiva, viimeisin, slotti }: { paiva: Paiva; viimeisin: string; slotti: Slotti | null }) {
  const ennen = siirra(paiva.pvm, -1), jalkeen = siirra(paiva.pvm, 1);
  return (
    <PeliKehys iho="tumma">
      <Crumbs items={[{ label: SN_NIMI, href: SN_HUBI }, { label: `${PAIVAN_NIMI} ${lyhytPvm(paiva.pvm)}` }]} />
      <main className="hub sh-paiva sn">
        <h1 className="hub-h1">{PAIVAN_NIMI}: {paivaNimi(paiva.pvm)}</h1>
        <div className="sh-palstat">
          <PaivanAaripaat rivit={paiva.rivit} />
          <PaivaKartta rivit={paiva.rivit} />
        </div>
        {slotti && <a className="hub-cta tn-cta-lime" href={SN_SIVU} data-tn-entry="saaniekka:eilen">Pelaa {VUORON_NIMI[slotti]} <span aria-hidden="true">→</span></a>}
        <nav className="sh-selaus" aria-label="Muut päivät">
          {ennen >= ARKISTO_ALKU ? <a href={paivaPolku(ennen)} rel="prev"><span aria-hidden="true">← </span>{paivaNimi(ennen)}</a> : <span />}
          {jalkeen <= viimeisin ? <a href={paivaPolku(jalkeen)} rel="next">{paivaNimi(jalkeen)}<span aria-hidden="true"> →</span></a> : <span />}
        </nav>
        <SaaLahteet />
      </main>
    </PeliKehys>
  );
}
