// AIKAMATKAN ALAOSAN NOSTO (CD "Aikamatka – mainosbannerit": alaosa 970×250 ja mobiili 390×260; Heikki 7.12.2026).
// Paikat: Historia-, Kulttuuri-, Vaalit- ja Urheilu-kokoelmien "Pelaa vielä nämä" -osio, Kumpi?-hubin ja Järjestä-hubin
// loppu. Palvelinkomponentti: ei animaatiota (CD), rulla näyttää vuoden paikallaan. Näkyy vain, kun Aikamatka on
// näkyvissä (julkaisukytkin) ja pelattavia vuosia on; vuosiväli datasta.
// Muoto valitaan paikan leveydestä (container query), ei näytön leveydestä: sama nosto toimii kapeassa hubissa ja
// leveässä kokoelmasivussa. Poikkeamat CD:stä: "Vuodet"-sana 8 → 12 px ja nappi 40 → 44 px (UI-säännöt 3 ja 4).
import { AIKAMATKA_POLKU, aikamatkaNakyvissa } from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";
import VuosiRulla from "./VuosiRulla";
import "./aikamatka-banneri.css";

const NAYTETTAVA = 1995; // CD:n staattinen vuosi; jos ei pelattava, viimeinen vuosi

export default async function AikamatkaNosto({ entry }: { entry: string }) {
  if (!aikamatkaNakyvissa()) return null;
  const vuodet = await haeVuodet().catch(() => []);
  if (!vuodet.length) return null;
  const min = vuodet[0].vuosi, max = vuodet[vuodet.length - 1].vuosi;
  const vuosi = vuodet.some((v) => v.vuosi === NAYTETTAVA) ? NAYTETTAVA : max;
  const vali = (luokka: string) => (
    <span className={`am-bnr-vali ${luokka}`}>
      <span className="am-bnr-vali-sana">Vuodet</span>
      <span className="am-bnr-vali-luku">{min}–{max}</span>
    </span>
  );
  return (
    <div className="am-nosto-paikka">
      <a className="am-nosto" href={AIKAMATKA_POLKU} aria-label="Aikamatka: valitse vuosi ja lähde aikamatkalle" data-tn-entry={entry}>
        <span className="am-nosto-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/20/aikamatka/hero-900.webp"
            srcSet="/20/aikamatka/hero-900.webp 900w, /20/aikamatka/hero.webp 1672w"
            sizes="(min-width: 1024px) 480px, 60vw"
            alt=""
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
          />
        </span>
        <span className="am-nosto-kortti">
          <span className="am-bnr-yla am-nosto-yla">
            <span className="am-bnr-nimi am-nosto-nimi">Aikamatka</span>
            {vali("am-nosto-vali--yla")}
          </span>
          <span className="am-bnr-ots am-nosto-ots">Kuinka paljon tiedät menneistä vuosista?</span>
          <span className="am-nosto-rulla">
            <VuosiRulla alku={vuosi} />
            {vali("am-nosto-vali--rulla")}
          </span>
          <span className="am-bnr-nappi am-nosto-nappi">
            Lähde aikamatkalle
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 H19" /><path d="M13 6 L19 12 L13 18" /></svg>
          </span>
        </span>
      </a>
    </div>
  );
}
