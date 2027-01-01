"use client";
// PÄIVÄN ÄLYPELI etusivun Päivän pelit -osiossa (Heikki 25.12.2026, CD-malli tietoniekka-kokeile-kortti.html, .es): sama
// Kerrostalokyttääjän lauta kuin visasivun Kokeile jotain muuta -kortissa, tilat selaimen tiedosta. Muoto "rivi" (PeliRivi, 1.1.2027).
import { ALYPELIT_SIVU } from "@/lib/alypelit/pelit";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { LautaRyhma, paivanHref, useKerrostalo } from "@/components/tn20/visa3/KerrostaloLauta";
import PeliRivi from "./PeliRivi";
import { useLahella } from "@/components/tn20/visa3/nakyviin";

export default function KerrostaloKortti({ iso, heti = false }: { iso: string; /** Piirrä lauta heti (promokirjasto). */ heti?: boolean }) {
  const [ref, lahella] = useLahella<HTMLAnchorElement>();
  const tila = useKerrostalo(iso, heti || lahella);
  const nappi = tila.ratkaistu ? "muut-alypelit" : "ala-rakentaa";
  return (
    <PeliRivi
      ref={ref} href={tila.ratkaistu ? ALYPELIT_SIVU : paivanHref(iso)} entry="etusivu:paivan-alypeli" vari="#E8A320" kuvanTausta="#ffb27a" tehty={tila.ratkaistu}
      onClick={() => kirjaaAly("banneri_klikkaus", { peli: "kerrostalokyttaaja", lahde: "banneri", nappi })}
      nimi={tila.ratkaistu ? "✓ Tehty tänään" : "Päivän älypeli"} otsikko={"Kerrostalo\u00ADkyttääjä"}
      nappi={tila.ratkaistu ? "Pelaa muut älypelit" : tila.talot.length ? "Jatka" : "Ala rakentaa"}
      kuva={<svg className="tn-ri-lauta" viewBox="0 0 140 140" aria-hidden="true"><LautaRyhma tila={tila} x={0} y={0} sivu={140} /></svg>}
    />
  );
}
