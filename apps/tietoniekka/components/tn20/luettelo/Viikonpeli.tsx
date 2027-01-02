// VIIKON KUVAVISA luettelosivun yläosassa (Heikki 2.1.2027): avoimen pelin kokoinen kortti ilman kysymystä, koska yrityksiä on yksi viikossa.
// Kuva on hubin Viikon kuvavisan hyväksytty kuva (hubi/ViikonKuvat.tsx). Koko kortti on linkki.
import ViikonKuvat, { type ViikonKuva } from "@/components/tn20/hubi/ViikonKuvat";
import "@/components/tn20/jatko/seuraava.css";

export default function Viikonpeli({ viikko, kuvia, jaljella, kuvat }: { viikko: number; kuvia: number; jaljella: string; kuvat: ViikonKuva[] }) {
  return (
    <a className="sp lu-auki lu-viikko" href="/kuvavisa/viikko" data-savy="kuvavisa" data-yla data-tn-entry="kuvavisat:viikko">
      <div className="sp-kortti" data-auki>
        <div className="lu-auki-yla"><h2>Viikon kuvavisa</h2><span className="lu-leima">Viikko {viikko}</span></div>
        <div className="lu-viikko-kuva" aria-hidden="true"><ViikonKuvat kuvat={kuvat} /></div>
        <div className="lu-viikko-ala"><p><b>{kuvia} kuvaa</b><span>{jaljella}</span></p><span className="lu-viikko-nappi">Pelaa</span></div>
      </div>
    </a>
  );
}
