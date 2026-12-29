// SÄÄNIEKAN TULOSSIVUN JATKO: yhteiset ehdotukset (SaaEhdotukset) ja havaintolähteet. Ohjeet ovat vain pelinäkymässä
// (Heikki 29.12.2026).
import SaaEhdotukset from "./SaaEhdotukset";
import { SaaLahteet } from "./SaaOhjeet";

export default function SaaAla() {
  return (
    <>
      <SaaEhdotukset mitta="saaniekka-tulos" />
      <div className="sn-lahteet"><SaaLahteet /></div>
    </>
  );
}
