// ÄLYPELIT — nosto toisille sivuille (Järjestä-hub, kokoelmapilotit Luonto, Euroviisut ja Nostalgia; Älypelit 1.0).
// Palvelinkomponentti: näyttää yhden tehtävän pelinoston (kuva + kysymys) ja avaa juuri sen tehtävän (?t=). Kokoelmasta
// tultaessa lähde ?l=kokoelma:<slug> ja paluu ?paluu=<slug>. Tehtävä vaihtuu päivittäin (siemen = päivä + paikka).
// Kiinteän sisällön peleissä nosto ei koskaan näytä tämän päivän tai seuraavan 7 päivän päivän tehtävää (vapaaTehtava).
// Ei näy, kun Älypelit on piilossa (julkaisukytkin) tai sisältöä ei saada: vanhat nostot jäävät paikalleen varalle.
import { helsinginPaiva } from "@/lib/aika";
import { alyHref, alyPeli, alypelitNakyvissa, ALYPELIT_SIVU } from "@/lib/alypelit/pelit";
import { vapaaTehtava, type Tehtava } from "@/lib/alypelit/paiva";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import AlyTeaser from "./AlyTeaser";
import "@/app/(tn20)/peli/alypelit/alypelit.css";
import "./alypelit-nosto.css";

export default async function AlypelitNosto({ peli, aihe, laji, kokoelma, entry, tehtava }: {
  peli: AlyPeli; aihe?: string; laji?: string; kokoelma?: string; entry: string; /** Valmiiksi haettu tehtävä. */ tehtava?: Tehtava;
}) {
  if (!alypelitNakyvissa()) return null;
  const iso = helsinginPaiva().iso;
  const t = tehtava ?? await vapaaTehtava(peli, { aihe, laji, siemen: `${iso}:${entry}`, iso }).catch(() => null);
  if (!t) return null;
  const p = alyPeli(peli);
  const n = nostoTeksti(t);
  const href = alyHref(peli, { t: t.tunniste, l: kokoelma ? `kokoelma:${kokoelma}` : "nosto", ...(kokoelma ? { paluu: kokoelma } : {}) });
  return (
    <aside className="aly-nostopaikka" aria-label="Älypelit">
      <a className="aly-ulkonosto" href={href} data-tn-entry={entry} style={{ ["--c" as string]: p.vari }}>
        <span className="aly-ulkonosto-kuva"><AlyTeaser t={t} sizes="(min-width: 760px) 360px, 100vw" /></span>
        <span className="aly-ulkonosto-teksti">
          <span className="aly-ulkonosto-merkki">Älypelit · {n.merkki}</span>
          <span className="aly-ulkonosto-otsikko">{n.otsikko}</span>
          <span className="aly-ulkonosto-kysymys">{n.kysymys}</span>
          <span className="aly-ulkonosto-cta">{p.cta} →</span>
        </span>
      </a>
      <a className="aly-ulkonosto-kaikki" href={ALYPELIT_SIVU}>Kaikki älypelit ›</a>
    </aside>
  );
}
