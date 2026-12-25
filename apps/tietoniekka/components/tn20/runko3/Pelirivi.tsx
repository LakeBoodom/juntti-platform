// KOKOELMARUNKO 3 — pelirivi tietokoneella (≥ 768 px, Heikki 25.12.2026): jokainen peli samalla pohjalla, eli 176 px:n
// tehtäväalue, pelin nimi ja Pelaa-nappi. Puhelimessa pelien omat kortit (Pelikortit.tsx). Rivi on aina täysi: yksi kortti
// kääntyy vaakaan. Kuvat ovat pelien omia kuvituksia (PeliKuvitus, PelimuotoKuvio, AlyTeaser), ei uusia kuvia.
import type { ReactNode } from "react";
import AlyTeaser from "@/components/tn20/alypelit/AlyTeaser";
import PeliKuvitus, { KUVITETUT } from "@/components/tn20/etusivu5/PeliKuvitus";
import PelimuotoKuvio from "@/components/tn20/pelimuotokortti/PelimuotoKuvio";
import type { PeliHaaste, PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { alyHref, alyPeli } from "@/lib/alypelit/pelit";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { Pelikortit3 } from "@/lib/kokoelmat/runko3/data";
import { ETUSIVUN_PELIMUODOT } from "@/lib/pelimuodot";
import { pieniKuva } from "@/lib/pieniKuva";
import { POTTI } from "@/lib/tuplaTaiKuitti";
import Pelipohja from "./Pelipohja";
import "@/components/tn20/pelikortti/pelikortti.css";

const JARJESTA = ETUSIVUN_PELIMUODOT.find((p) => p.slug === "jarjesta")!;
const KUITTI = POTTI[7];

/** Kysymys ja kaksi vaihtoehtoa: vaihtoehto vie valinnan mukanaan peliin. Pitkät vaihtoehdot allekkain. */
export function KumpiPohja({ haaste }: { haaste: PeliHaaste }) {
  const vaihtoehdot = haaste.vaihtoehdot ?? [];
  const pitka = vaihtoehdot.some((v) => v.teksti.length > 24 || pisinSana(v.teksti) > 11);
  return (
    <Pelipohja avain="kumpi" nimi="Kumpi?" href={haaste.href}>
      <p className="kr3-gk-kysymys">{katko(haaste.kysymys)}</p>
      <div className="kr3-gk-pari" data-pino={pitka || undefined}>
        {vaihtoehdot.map((v, i) => [i > 0 && <i key="vai">vai</i>, <a key={v.href} href={v.href}>{katko(v.teksti)}</a>])}
      </div>
    </Pelipohja>
  );
}

const HAASTEET = { "kaksi-totta": "Kaksi totta, yksi tarua", kumpi: "Kumpi?", jarjesta: "Järjestä" };

export function HaastePohja({ kortti: { tyyppi, haaste, href, otsikko } }: { kortti: PelimuotoKortti }) {
  if (tyyppi === "kumpi" && haaste?.vaihtoehdot) return <KumpiPohja haaste={haaste} />;
  return (
    <Pelipohja avain={tyyppi} nimi={HAASTEET[tyyppi]} href={haaste?.href ?? href} alue="vari">
      <span className="kr3-gk-kuvio" data-tyyppi={tyyppi} aria-hidden="true"><PelimuotoKuvio tyyppi={tyyppi} /></span>
      <p className="kr3-gk-kysymys">{katko(haaste?.kysymys ?? otsikko)}</p>
    </Pelipohja>
  );
}

export function KuvaPohja({ peli: m, href = m.href }: { peli: (typeof ETUSIVUN_PELIMUODOT)[number]; href?: string }) {
  return (
    <Pelipohja avain={m.slug} nimi={m.nimi} href={href} alue="kuvitus">
      <span className="tn-es-peli-kuva">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {KUVITETUT.has(m.slug) ? <PeliKuvitus slug={m.slug} /> : <img className="tn-es-peli-img" src={pieniKuva(m.kuva, "640") ?? undefined} alt="" loading="lazy" decoding="async" />}
      </span>
    </Pelipohja>
  );
}

export function TuplaPohja({ aihe, href }: { aihe: string; href: string }) {
  return (
    <Pelipohja avain="tupla" nimi="Tupla tai kuitti" tagi={aihe} href={href} alue="tupla">
      <span className="kr3-gk-tupla" aria-hidden="true">
        <span className="kr3-kolikot" />
        <span className="kr3-kuitti"><span>Kuitti</span><b>{KUITTI}</b></span>
      </span>
      <p className="kr3-tupla-ots">Kuitti nyt vai<br />tuplana <em>{KUITTI * 2}?</em></p>
    </Pelipohja>
  );
}

export function AlyPohja({ tehtava: t, kokoelma }: { tehtava: Tehtava; kokoelma: string }) {
  const { merkki, otsikko } = nostoTeksti(t);
  return (
    <Pelipohja avain={t.peli} nimi={merkki || alyPeli(t.peli).nimi} tagi={otsikko} href={alyHref(t.peli, { t: t.tunniste, l: `kokoelma:${kokoelma}`, paluu: kokoelma })} alue="kuvitus">
      <AlyTeaser t={t} sizes="(min-width: 1200px) 580px, 50vw" />
    </Pelipohja>
  );
}

export default function Pelirivi({ kokoelma, pelit, omat = [] }: { kokoelma: string; pelit: Pelikortit3; /** Sivun omat pelit samalla pohjalla, ensimmäisinä. */ omat?: ReactNode[] }) {
  const { kuvakortit, kumpi, jarjesta, alypeli, tupla, haasteet } = pelit;
  const kortit: ReactNode[] = [
    ...omat,
    ...haasteet.map((k) => <HaastePohja key={k.href} kortti={k} />),
    ...kuvakortit.map((m) => <KuvaPohja key={m.slug} peli={m} href={m.osoite} />),
    ...(kumpi ? [<KumpiPohja key="kumpi" haaste={kumpi} />] : []),
    ...(jarjesta ? [<KuvaPohja key="jarjesta" peli={JARJESTA} href={jarjesta.href} />] : []),
    ...(tupla ? [<TuplaPohja key="tupla" {...tupla} />] : []),
    ...(alypeli ? [<AlyPohja key="alypeli" tehtava={alypeli} kokoelma={kokoelma} />] : []),
  ];
  if (!kortit.length) return null;
  return <div className="kr3-pelirivi" data-maara={kortit.length}>{kortit}</div>;
}
