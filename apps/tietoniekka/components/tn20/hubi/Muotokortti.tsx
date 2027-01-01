// PELIMUODON OSIO Tietopelit-hubissa: tietokoneella kirjaston pelikortti, puhelimessa vaakakortti (Heikki 31.12.2026: viisi täysikokoista
// korttia allekkain tekisi hubista liian pitkän). Alla aiherivi ja linkki luetteloon.
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import type { MuodonOsio } from "@/lib/tietopelit/hubi";
import { HubiAiheet, HubiLinkki } from "./Hubipohja";
import Muotolaatta, { type LaattaAvain } from "./Muotolaatta";

export default function Muotokortti({ osio: { muoto, aihe, promo, aiheet, maara } }: { osio: MuodonOsio }) {
  return (
    <div className="hb-muoto" id={muoto.avain}>
      <Pelipromo promo={promo} />
      <Vaakakortti muoto={muoto.avain} nimi={muoto.nimi} lause={promo.lause} aihe={aihe.nimi} href={promo.href} />
      {aiheet.length > 0 && <HubiAiheet nimi={`${muoto.nimi}: muita aiheita`} aiheet={aiheet} />}
      {muoto.luettelo && <HubiLinkki href={muoto.luettelo.href}>{muoto.luettelo.linkki(maara)}</HubiLinkki>}
    </div>
  );
}

export function Vaakakortti({ muoto, nimi, lause, aihe, href }: { muoto: LaattaAvain; nimi: string; lause: string; /** Kortin avaama aihe. */ aihe: string; href: string }) {
  return (
    <a className="hb-vaaka" href={href}>
      <Muotolaatta muoto={muoto} />
      <span className="hb-vaaka-teksti"><span className="hb-vaaka-nimi">{nimi}</span><span className="hb-vaaka-lause">{lause}</span><span className="hb-vaaka-kehote">{aihe}<span aria-hidden="true"> →</span></span></span>
    </a>
  );
}
