"use client";
// PÄIVÄN ÄLYPELI etusivun Päivän pelit -osiossa (Heikki 25.12.2026, CD-malli tietoniekka-kokeile-kortti.html, .es): sama
// Kerrostalokyttääjän lauta kuin visasivun Kokeile jotain muuta -kortissa, tilat selaimen tiedosta.
import { ALYPELIT_SIVU } from "@/lib/alypelit/pelit";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { LautaRyhma, paivanHref, useKerrostalo } from "@/components/tn20/visa3/KerrostaloLauta";
import { useLahella } from "@/components/tn20/visa3/nakyviin";

export default function KerrostaloKortti({ iso, heti = false }: { iso: string; /** Piirrä lauta heti (promokirjasto). */ heti?: boolean }) {
  const [ref, lahella] = useLahella<HTMLAnchorElement>();
  const tila = useKerrostalo(iso, heti || lahella);
  const nappi = tila.ratkaistu ? "muut-alypelit" : "ala-rakentaa";
  return (
    <a
      ref={ref} className="tn-es-krt" href={tila.ratkaistu ? ALYPELIT_SIVU : paivanHref(iso)} data-tn-entry="etusivu:paivan-alypeli"
      onClick={() => kirjaaAly("banneri_klikkaus", { peli: "kerrostalokyttaaja", lahde: "banneri", nappi })}
    >
      <span className="tn-es-krt-kuva"><svg viewBox="0 0 140 140" aria-hidden="true"><LautaRyhma tila={tila} x={0} y={0} sivu={140} /></svg></span>
      <span className="tn-es-krt-teksti">
        <span className="tn-es-krt-yla">
          <span className="tn-es-krt-kicker" data-tehty={tila.ratkaistu || undefined}>{tila.ratkaistu ? "✓ Tehty tänään" : "Päivän älypeli"}</span>
          <span className="tn-es-krt-h">Kerrostalo&shy;kyttääjä</span>
        </span>
        <span className="tn-es-nappi tn-es-krt-nappi">{tila.ratkaistu ? "Pelaa muut älypelit" : tila.talot.length ? "Jatka" : "Ala rakentaa"}</span>
      </span>
    </a>
  );
}
