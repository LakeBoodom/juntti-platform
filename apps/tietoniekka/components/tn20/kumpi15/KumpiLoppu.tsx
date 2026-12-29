"use client";
// KUMPI? JA YHDISTÄ — yhteinen loppunäkymä (Claude Design, lukittu 29.12.2026): mitali ja tulos, Pelaa uudelleen (lime), muut
// aiheet, jako ja Pelaa seuraavaksi. Jako on sivuston yhteinen painike ja ikkuna, suositukset yhteinen SeuraavaksiRivi.
import { useEffect, useState, type ReactNode } from "react";
import JaaPainike from "@/components/tn20/jako/JaaPainike";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import SeuraavaksiRivi, { type SkPaikka } from "@/components/tn20/seuraavaksi/SeuraavaksiRivi";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { tulosjakoteksti } from "@/lib/korttinimi";
import { plausible, type Pelitapa } from "@/lib/kumpi/kirjaus";
import { ERASSA, ERAT, MITALIT, PAREJA, mitaliTaso } from "@/lib/kumpi15/mitalit";
import PeliPalkki, { type KolmenElamanPeli, type PelinAihe } from "./PeliPalkki";
import { Aihekuvake, Aihekuviokaista, Mitali, Viivakuva } from "./Kuviot";

export type AiheLinkki = { nimi: string; href: string; kuvio: AihekuvioAvain };

const SANAT = {
  kumpi: { nimi: "Kumpi?", erotin: " ", verbi: "selvitetty", mina: "selvitin" },
  yhdista: { nimi: "Yhdistä", erotin: ": ", verbi: "yhdistetty", mina: "yhdistin" },
} as const;

export default function KumpiLoppu({ peli = "kumpi", n, edellinen, aihe, siemen, polku, pelitapa = "kierros", seuraavat, aiheet, jatko }: {
  peli?: KolmenElamanPeli;
  /** Selvitetyt parit 0–15. */
  n: number;
  /** Aiheen aiempi ennätys, null = ei aiempaa (tai Päivän Kumpi?). */
  edellinen: number | null;
  aihe: PelinAihe;
  siemen: string;
  polku: string;
  pelitapa?: Pelitapa;
  seuraavat: SkPaikka[];
  aiheet: AiheLinkki[];
  /** Suosittelumallin ehdotukset (jatko/PelinJalkeen) Pelaa seuraavaksi -rivin tilalla. */
  jatko?: ReactNode;
}) {
  const paivan = pelitapa === "paivan";
  const taso = mitaliTaso(n);
  const uusi = edellinen !== null && n > edellinen;
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(location.origin), []);
  const { verbi, mina, ...sanat } = SANAT[peli];
  const nimi = paivan ? "Päivän Kumpi?" : `${sanat.nimi}${sanat.erotin}${aihe.nimi}`;
  const url = origin && (paivan ? `${origin}${polku}` : `${origin}${polku}${polku.includes("?") ? "&" : "?"}sarja=${encodeURIComponent(siemen)}`);
  return (
    <PeliKehys iho="tumma" className={peli === "kumpi" ? "k3" : "k3 yh"}>
      <div className="k3-runko k3-runko--loppu" data-jatko={jatko ? "" : undefined}>
        <PeliPalkki peli={peli} aihe={aihe} paivan={paivan}>
          {paivan ? null : <span className="k3-ennatys">{uusi ? `Aiempi ${edellinen}` : `Ennätys ${Math.max(n, edellinen ?? 0)}`}/{PAREJA}</span>}
        </PeliPalkki>
        <main id="main">
          <div className="k3-loppu">
            <section className="k3-tulos" aria-label="Tulos">
              <div className="k3-tulos-yla">
                <Aihekuviokaista kuvio={aihe.kuvio} />
                {uusi ? (
                  <p className="k3-uusi"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>Uusi ennätys</p>
                ) : null}
                <Mitali taso={taso} className="k3-loppumitali" />
              </div>
              <p className="k3-luku">{n}<span>/{PAREJA}</span></p>
              <p className="k3-luku-alla">{taso === -1 ? "Ei mitalia" : MITALIT[taso]} · paria {verbi}</p>
              <ul className="k3-erat">
                {ERAT.map((e, j) => {
                  const ok = n >= (j + 1) * ERASSA, osa = !ok && n > j * ERASSA;
                  return <li key={e} data-tila={ok ? "ok" : osa ? "osa" : "ei"}>{osa ? `${e} ${n - j * ERASSA}/${ERASSA}` : e}{ok ? <svg role="img" aria-label={verbi} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}</li>;
                })}
              </ul>
            </section>
            <div className="k3-jatko">
              {paivan ? <a className="tn-cta-lime k3-cta" href="/kumpi/yleisvisa">Pelaa Yleisvisa</a> : <a className="tn-cta-lime k3-cta" href={polku}>Pelaa uudelleen</a>}
              <h2 className="k3-h2">{paivan ? "Pelaa aihe" : "Pelaa toinen aihe"}</h2>
              <ul className="k3-aiheet">
                {aiheet.map((a) => (
                  <li key={a.href}><a href={a.href}><span aria-hidden="true"><Aihekuvake kuvio={a.kuvio} koko={22} paksuus={1.9} /></span>{a.nimi}</a></li>
                ))}
                <li><a href={`/${peli}`} data-kaikki><span aria-hidden="true"><Viivakuva d="M5 6h14M5 12h14M5 18h14" koko={22} paksuus={1.9} /></span>Kaikki aiheet</a></li>
              </ul>
              <div className="k3-jako">
                <JaaPainike
                  laji="peli"
                  jako={{
                    nimi, url, tulosUrl: url && `${url}${url.includes("?") ? "&" : "?"}oikein=${n}`,
                    tuloslause: tulosjakoteksti(nimi, `${mina} ${n}/${PAREJA} paria`), tulosValinta: n > 0,
                    onJaettu: (k) => plausible(`${peli}_share`, { kanava: k, teema: aihe.slug, pelitapa }),
                  }}
                />
              </div>
            </div>
          </div>
          {jatko ? null : <div className="k3-seuraavaksi">
            <SeuraavaksiRivi otsikko="Pelaa seuraavaksi" paikat={seuraavat} meta={{ pilotti: null, nakyma: "tulos", lahde: `${peli}-${paivan ? "paivan" : aihe.slug}` }} id="kp-sk" />
          </div>}
        </main>
      </div>
      {jatko}
    </PeliKehys>
  );
}
