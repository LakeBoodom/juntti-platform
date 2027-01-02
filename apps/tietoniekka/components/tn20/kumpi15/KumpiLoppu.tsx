"use client";
// KUMPI? JA YHDISTÄ — yhteinen loppunäkymä (Claude Design, lukittu 29.12.2026): mitali ja tulos,
// Pelaa uudelleen ja jako, vieressä seuraava aihe auki (Heikki 2.1.2027). Jako on sivuston yhteinen painike ja ikkuna, ehdotukset yhteinen suosittelumalli (jatko/PelinJalkeen).
import { useEffect, useState, type ReactNode } from "react";
import JaaPainike from "@/components/tn20/jako/JaaPainike";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Tulosrunko, { Tulosluku, Uudelleen } from "@/components/tn20/jatko/Tulosrunko";
import { tulosjakoteksti } from "@/lib/korttinimi";
import { plausible, type Pelitapa } from "@/lib/kumpi/kirjaus";
import { ERASSA, ERAT, MITALIT, PAREJA, mitaliTaso } from "@/lib/kumpi15/mitalit";
import PeliPalkki, { type KolmenElamanPeli, type PelinAihe } from "./PeliPalkki";
import { Mitali } from "./Kuviot";

const SANAT = {
  kumpi: { nimi: "Kumpi?", erotin: " ", verbi: "selvitetty", mina: "selvitin" },
  yhdista: { nimi: "Yhdistä", erotin: ": ", verbi: "yhdistetty", mina: "yhdistin" },
} as const;

export default function KumpiLoppu({ peli = "kumpi", n, edellinen, aihe, siemen, polku, pelitapa = "kierros", seuraava, jatko }: {
  peli?: KolmenElamanPeli;
  /** Selvitetyt parit 0–15. */
  n: number;
  /** Aiheen aiempi ennätys, null = ei aiempaa (tai Päivän Kumpi?). */
  edellinen: number | null;
  aihe: PelinAihe;
  siemen: string;
  polku: string;
  pelitapa?: Pelitapa;
  /** Seuraava peli auki (jatko/SeuraavaPeli). */
  seuraava: ReactNode;
  /** Suosittelumallin ehdotukset (jatko/PelinJalkeen). */
  jatko: ReactNode;
}) {
  const paivan = pelitapa === "paivan";
  const taso = mitaliTaso(n);
  const uusi = edellinen !== null && n > edellinen;
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(location.origin), []);
  const { verbi, mina, ...sanat } = SANAT[peli];
  const nimi = paivan ? "Päivän Kumpi?" : `${sanat.nimi}${sanat.erotin}${aihe.nimi}`;
  const url = origin && (paivan ? `${origin}${polku}` : `${origin}${polku}${polku.includes("?") ? "&" : "?"}sarja=${encodeURIComponent(siemen)}`);
  const mitali = taso === -1 ? "Ei mitalia" : MITALIT[taso];
  return (
    <PeliKehys iho="tumma" className={peli === "kumpi" ? "k3" : "k3 yh"}>
      <div className="k3-runko k3-runko--loppu">
        <PeliPalkki peli={peli} aihe={aihe} paivan={paivan} />
        <main id="main">
          <Tulosrunko
            savy={peli}
            otsikko={`${n}/${PAREJA} paria ${verbi}`}
            seuraava={seuraava}
            napit={
              <>
                {paivan ? null : <Uudelleen teksti="Pelaa uudelleen" href={polku} />}
                <JaaPainike
                  laji="peli"
                  jako={{
                    nimi, url, tulosUrl: url && `${url}${url.includes("?") ? "&" : "?"}oikein=${n}`,
                    tuloslause: tulosjakoteksti(nimi, `${mina} ${n}/${PAREJA} paria`), tulosValinta: n > 0,
                    onJaettu: (k) => plausible(`${peli}_share`, { kanava: k, teema: aihe.slug, pelitapa }),
                  }}
                />
              </>
            }
          >
            {paivan ? null : (
              <div className="k3-loppu-yla">
                {uusi ? <p className="k3-uusi"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>Uusi ennätys</p> : <span />}
                <span>{uusi ? `Aiempi ${edellinen}` : `Ennätys ${Math.max(n, edellinen ?? 0)}`}/{PAREJA}</span>
              </div>
            )}
            <div className="k3-loppu-tulos">
              <Mitali taso={taso} className="k3-loppumitali" />
              <Tulosluku n={n} kaikki={PAREJA}><span className="k3-loppu-taso">{mitali}</span>{uusi && <small>Uusi ennätys</small>}</Tulosluku>
            </div>
            <ul className="k3-erat">
              {ERAT.map((e, j) => {
                const ok = n >= (j + 1) * ERASSA, osa = !ok && n > j * ERASSA;
                return <li key={e} data-tila={ok ? "ok" : osa ? "osa" : "ei"}>{osa ? `${e} ${n - j * ERASSA}/${ERASSA}` : e}{ok ? <svg role="img" aria-label={verbi} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}</li>;
              })}
            </ul>
          </Tulosrunko>
        </main>
      </div>
      {jatko}
    </PeliKehys>
  );
}
