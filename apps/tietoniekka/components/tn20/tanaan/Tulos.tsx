"use client";
// PÄIVÄN VISA 2.0 — tulosnäkymä (CD Tulos.dc.html, toteutusbrief 9.12.2026 vaihe 2). Järjestys lukittu:
// x/7 ja lause (+ putki) → tuloskortti (Loppi) → Jakoalue → [tilastorivi, kun dataa kertyy] →
// Nähdään huomenna → päivän kysymykset listana jatkokortteineen → muut päiväpelit (SeuraavaPeli).
// Tilastoriville ei piirretä tyhjää laatikkoa (UI-sääntö 9); paikka on merkitty tähän kommenttiin.
import { useEffect, useState } from "react";
import Jakoalue from "@/components/tn20/jako/Jakoalue";
import { SeuraavaPeli } from "@/components/tn20/pelikehys/PeliTulos";
import { tulosjakoteksti } from "@/lib/korttinimi";
import { MIKA_MAA_RIVI } from "@/lib/seuraavaksi/pelirivit";
import type { Pelimuoto } from "@/lib/pelimuodot";
import { oikea7, oikeinYhteensa, YHTEENSA, type Eteneminen, type Paiva } from "@/lib/tanaan/tyypit";
import { Nuoli } from "./Seitsemas";
import Loppi from "./Loppi";

/** Muut päiväpelit tuloksen lopussa. */
const PAIVAPELIT: Pelimuoto[] = [
  { slug: "mika-maa", nimi: "Mikä maa?", ikoni: "kartta", kuvaus: MIKA_MAA_RIVI, href: "/peli/mika-maa", tila: "pelattava", serves: [] },
  { slug: "kumpi-paivan", nimi: "Päivän Kumpi?", ikoni: "kumpi", kuvaus: "Uudet kymmenen kysymystä päivittäin", href: "/kumpi/paivan", tila: "pelattava", serves: [] },
  { slug: "junankuljettaja", nimi: "Junankuljettaja", ikoni: "ketju", kuvaus: "Järjestä asemat radan varrelle", href: "/peli/junankuljettaja", tila: "pelattava", serves: [] },
];

/** Yksi lause tuloksesta (CD Tulos.dc.html). */
const LAUSE: Record<number, string> = {
  7: "Koko päivä hallussa. Harvinaisen hyvä suoritus.",
  6: "Yksi jäi kiertämään, muuten päivä meni kuin aamukahvi.",
  5: "Hyvä päivä: suurin osa meni oikein.",
  4: "Puolet ja vähän päälle. Huomenna uusi päivä.",
  3: "Päivä pelattu, uutiset vähän kesken.",
  2: "Tämä oli niitä päiviä. Huomenna paremmin.",
  1: "Tämä oli niitä päiviä. Huomenna paremmin.",
  0: "Päivä pelattu. Huomenna uusi yritys.",
};

function useLaskuri() {
  const [teksti, setTeksti] = useState<string | null>(null);
  useEffect(() => {
    const laske = () => {
      // Keskiyö Suomen aikaa: minuutit Helsingin kellosta.
      const osat = new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      const h = Number(osat.find((o) => o.type === "hour")?.value ?? 0), m = Number(osat.find((o) => o.type === "minute")?.value ?? 0);
      const jaljella = 24 * 60 - (h * 60 + m);
      setTeksti(`${Math.floor(jaljella / 60)} h ${jaljella % 60} min`);
    };
    laske();
    const t = setInterval(laske, 30_000);
    return () => clearInterval(t);
  }, []);
  return teksti;
}

export default function Tulos({ paiva, e, putki, arkisto, jakoUrl, julkaisija }: {
  paiva: Paiva;
  julkaisija: string;
  e: Eteneminen;
  putki: number;
  /** Mennyt päivä: ei laskuria. */
  arkisto: boolean;
  jakoUrl: string | null;
}) {
  const oikein = oikeinYhteensa(paiva, e);
  const laskuri = useLaskuri();
  const s = paiva.seitsemas;
  /* Jaettu linkki kantaa tuloksen (?t=), jolloin jakokuvassa on leima (app/og/paivan-visa). */
  const url = jakoUrl ? `${jakoUrl}${jakoUrl.includes("?") ? "&" : "?"}t=${oikein}` : null;
  return (
    <div className="tv-tu">
      <div className="tv-tu-vasen">
        <section className="tv-tu-score" aria-labelledby="tv-tu-h">
          <h2 id="tv-tu-h" className="tv-sr" tabIndex={-1}>Tulos: {oikein}/{YHTEENSA}</h2>
          <div className="tv-tu-n" aria-hidden="true"><span className="tv-tu-big">{oikein}/{YHTEENSA}</span></div>
          <p className="tv-tu-lause">{LAUSE[oikein] ?? LAUSE[0]}</p>
          {putki >= 2 && (
            <span className="tv-tu-putki">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" />
              </svg>
              {putki} päivän putki
            </span>
          )}
        </section>
        {paiva.loppi.length > 0 && (
          <div className="tv-tu-kortti">
            <Loppi pvm={paiva.pvm} juhla={paiva.juhla} rivit={paiva.loppi} leima={`${oikein}/${YHTEENSA}`} arkisto={arkisto} julkaisija={julkaisija} />
          </div>
        )}
        <Jakoalue
          className="tv-tu-jako"
          id="tv-jako-h"
          otsikko="Jaa tulos"
          waNappi="Jaa WhatsAppissa"
          teksti={tulosjakoteksti("Päivän visa", `sain ${oikein}/${YHTEENSA}`)}
          url={url}
          natiiviOtsikko="Päivän visa"
        />
        {!arkisto && (
          <div className="tv-tu-huom">
            <h2 className="tv-tu-h2">Nähdään huomenna</h2>
            {laskuri && <span className="tv-tu-cd">{laskuri}</span>}
          </div>
        )}
      </div>
      <div className="tv-tu-oikea">
        <section className="tv-tu-list" aria-labelledby="tv-tu-kys">
          <h2 className="tv-tu-h2" id="tv-tu-kys">Päivän kysymykset</h2>
          <ol>
            {paiva.kysymykset.map((k, i) => {
              const v = e.valinnat[i];
              const ok = v === k.oikea;
              return (
                <li key={k.nro} className="tv-tu-it">
                  <span className="tv-tu-k">{k.kicker}</span>
                  <Merkki ok={ok} tyhja={v == null} />
                  <p className="tv-tu-j">{k.juonto}</p>
                  <div className="tv-tu-a">
                    <div>{k.kysymys}</div>
                    <div>Oikea: <b>{k.vaihtoehdot[k.oikea]}</b></div>
                    {!ok && <div>{v == null ? "Jäi vastaamatta" : `Sinä: ${k.vaihtoehdot[v]}`}</div>}
                  </div>
                  {k.jatko && <a className="tv-tu-x" href={k.jatko.url}>{k.jatko.teksti} <Nuoli /></a>}
                </li>
              );
            })}
            <li className="tv-tu-it">
              <span className="tv-tu-k">{s.kicker}</span>
              <Merkki ok={!!e.q7?.ok} tyhja={!e.q7} />
              <p className="tv-tu-j">{s.juonto}</p>
              <div className="tv-tu-a">
                <div>{s.peli.muoto === "kumpi" ? s.peli.kysymys : s.peli.saanto}</div>
                <div>Oikea: <b>{oikea7(s)}</b></div>
              </div>
            </li>
          </ol>
        </section>
        <SeuraavaPeli seuraavat={PAIVAPELIT} />
      </div>
    </div>
  );
}

function Merkki({ ok, tyhja }: { ok: boolean; tyhja: boolean }) {
  return (
    <span className={`tv-tu-m ${ok ? "ok" : "no"}`} aria-label={tyhja ? "jäi vastaamatta" : ok ? "oikein" : "väärin"}>
      {tyhja ? "–" : ok ? "✓" : "✗"}
    </span>
  );
}
