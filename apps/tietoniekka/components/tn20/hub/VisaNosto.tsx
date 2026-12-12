// HENKILÖSIVUN VISANOSTO (brief 11.12.2026): visan ensimmäinen kysymys vastausvaihtoehtoineen heti ikärivin alla.
// Malli Euroviisujen pelibannereista (Kaksi totta, Kumpi?): vaihtoehdon napautus avaa visan, valinta kirjataan
// ensimmäiseen kysymykseen (&valinta=1–4) ja peli jatkuu toisesta. Palvelinkomponentti: pelkkiä linkkejä, ei selain-JS:ää
// eikä oikeaa vastausta HTML:ssä tai RSC-datassa (oikeellisuus ratkaistaan visasivulla).
// Mittaus: data-tn-entry → quiz_plays.entry "henkilosivu-nosto" (vastaus) / "henkilosivu-nosto:kaikki" (koko visa).
// Johdanto on sama kaikille (ei nimen taivutusta eikä ikää: edesmenneillä ikärivi on erilainen). Tyylit henkilo.css.
import type { VisaNosto as Nosto } from "@/lib/henkilo";

const KIRJAIMET = ["A", "B", "C", "D"];

export default function VisaNosto({ nosto, aloitaHref }: { nosto: Nosto; aloitaHref: string }) {
  const sep = aloitaHref.includes("?") ? "&" : "?";
  return (
    <section className="hs-visanosto" aria-labelledby="hs-visanosto-k" data-tn-entry="henkilosivu-nosto">
      <p className="hs-visanosto-johdanto">Ikä selvisi. Entä tiedätkö tämän?</p>
      <h2 id="hs-visanosto-k" className="hs-visanosto-kysymys">{nosto.kysymys}</h2>
      <ul className="hs-visanosto-vaihtoehdot">
        {nosto.vaihtoehdot.map((v, i) => (
          <li key={i}>
            <a className="hs-visanosto-vaihtoehto" href={`${aloitaHref}${sep}k=${encodeURIComponent(nosto.id)}&valinta=${i + 1}`}>
              <span className="hs-visanosto-kirjain" aria-hidden="true">{KIRJAIMET[i]}</span>
              <span className="hs-visanosto-teksti">{v}</span>
            </a>
          </li>
        ))}
      </ul>
      <a className="hs-visanosto-kaikki" href={aloitaHref} data-tn-entry="henkilosivu-nosto:kaikki">
        Pelaa kaikki {nosto.kysymyksia} kysymystä <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}
