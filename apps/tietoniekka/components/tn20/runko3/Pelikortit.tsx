// KOKOELMARUNKO 3 — kokoelman pelikortit: yksi kortti pelimuotoa kohti, aina pelin hyväksytty kortti (Heikki 24.12.2026).
// Kumpi?-kortin vaihtoehto on linkki, joka vie valinnan mukanaan (?sarja=<siemen>&valinta=1|2): peli alkaa sen
// paljastuksesta ja jatkuu toisesta parista. Tietokoneella (≥ 768 px) kortit ovat yhteisellä pohjalla (Pelirivi.tsx). Järjestä = etusivun pelikortti, Tupla = kuittipromo, älypeli = Älypelien nosto.
import type { ReactNode } from "react";
import AlypelitNosto from "@/components/tn20/alypelit/AlypelitNosto";
import PeliKortti from "@/components/tn20/pelikortti/PeliKortti";
import PelimuotoKortit from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { katko } from "@/lib/kokoelmat/data";
import { ALYPELIT_SIVU } from "@/lib/alypelit/pelit";
import type { Megavisa, Pelikortit3 } from "@/lib/kokoelmat/runko3/data";
import type { Runko3Asetus } from "@/lib/kokoelmat/runko3/tyypit";
import { ETUSIVUN_PELIMUODOT } from "@/lib/pelimuodot";
import Megakortti from "./Megakortti";
import Pelirivi from "./Pelirivi";
import TuplaPromo from "./TuplaPromo";

const JARJESTA = ETUSIVUN_PELIMUODOT.find((p) => p.slug === "jarjesta")!;

export default function Pelikortit({ kokoelma, otsikko, pelit, kaikki, linkit: muut = [], omat, omatPohjat, mega, entry }: { kokoelma: string; otsikko: string; pelit: Pelikortit3; /** Linkki pelimuodon muihin peleihin. */ kaikki?: { nimi: string; href: string }; linkit?: Runko3Asetus["pelit"]["linkit"]; /** Sivun omien pelien kortit ensimmäisinä. */ omat?: ReactNode; /** Samat pelit tietokoneen yhteisellä pohjalla. */ omatPohjat?: ReactNode[]; mega?: Megavisa | null; entry: string }) {
  const { kuvakortit, kumpi, jarjesta, alypeli, tupla, haasteet, loput } = pelit;
  const linkit: NonNullable<typeof muut> = [...(kaikki ? [kaikki, ...loput.filter((l) => l.href !== kaikki.href)] : loput), ...muut];
  const maara = [kumpi, jarjesta, tupla].filter(Boolean).length + kuvakortit.length;
  if (!maara && !alypeli && !haasteet.length && !omat && !mega) return null;
  return (
    <section className="kr3-osio" aria-labelledby="kr3-pelit-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-pelit-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <Pelirivi kokoelma={kokoelma} pelit={pelit} omat={omatPohjat} />
      <div className={haasteet.length > 0 && maara > 0 ? "kr3-pelipalstat kr3-puhelin" : "kr3-puhelin"}>
        {haasteet.length > 0 && <PelimuotoKortit kortit={haasteet} nimi={otsikko} />}
        {omat}
        {maara > 0 && <div className="kr3-pelit" data-maara={maara}>
          {kuvakortit.map((m) => <PeliKortti key={m.slug} peli={m} href={m.osoite} sar={maara} />)}
          {kumpi && (
            <div className="kr3-peli">
              <h3 className="kr3-peli-laji">Kumpi?</h3>
              <p className="kr3-peli-kysymys">{katko(kumpi.kysymys)}</p>
              <div className="kr3-pari">
                {kumpi.vaihtoehdot?.map((v) => <a key={v.href} className="kr3-valinta" href={v.href}>{katko(v.teksti)}</a>)}
              </div>
            </div>
          )}
          {jarjesta && <PeliKortti peli={JARJESTA} href={jarjesta.href} />}
          {tupla && <TuplaPromo aihe={tupla.aihe} href={tupla.href} muoto="kapea" />}
        </div>}
      </div>
      {mega && <Megakortti mega={mega} />}
      {(linkit.length > 0 || alypeli) && (
        <div className="kr3-loput" data-vain-tietokone={linkit.length ? undefined : ""}>
          {linkit.map((l) => <a key={l.href} id={l.id} className="kr3-kaikki" href={l.href}>{l.nimi} <span aria-hidden="true">→</span></a>)}
          {alypeli && <a className="kr3-kaikki kr3-tietokone" href={ALYPELIT_SIVU}>Kaikki älypelit <span aria-hidden="true">→</span></a>}
        </div>
      )}
      {alypeli && <div className="kr3-puhelin"><AlypelitNosto peli={alypeli.peli} tehtava={alypeli} kokoelma={kokoelma} entry={entry} /></div>}
    </section>
  );
}
