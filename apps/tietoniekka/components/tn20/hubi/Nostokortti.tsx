// HUBIN PÄIVÄN PELI: perhehubin heron kortti (kirjaston koko "hubin päivän peli"). Pelkkä ulkoasu; tilan ja kuvan antaa perheen oma selainosa.
import type { ReactNode } from "react";
import "./hubipohja.css";
import type { PromoTila } from "@/lib/promo/tyypit";

export const Vaakku = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export default function Nostokortti({ peli, nimi, merkki, nappi, kuva, tila, tehtyna = "Tehty tänään", href, avaa }: {
  peli: string; nimi: ReactNode;
  /** "Päivän älypeli", "Päivän karttapeli". */
  merkki: string;
  nappi: string; kuva: ReactNode; tila: PromoTila | null; /** Pelatun merkki; viikon pelissä "Pelattu". */ tehtyna?: string; href: string; avaa?: () => void;
}) {
  const tehty = tila === "tehty";
  return (
    <a className="hb-nosto" href={href} data-peli={peli} data-tila={tila ?? undefined} onClick={avaa}>
      <span className="hb-nosto-kuva pp-paikka" aria-hidden="true">{kuva}</span>
      <span className="hb-nosto-teksti">
        <span className="hb-nosto-yla">
          <span className="hb-nosto-merkki" data-tehty={tehty || undefined}>{tehty ? <><Vaakku />{tehtyna}</> : merkki}</span>
          <h2 className="hb-nosto-nimi">{nimi}</h2>
        </span>
        <span className="hb-nosto-nappi">{nappi}</span>
      </span>
    </a>
  );
}
