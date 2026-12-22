"use client";
// LUONTO 2.0 — PÄIVÄN ÄÄNI (CD-paketti 1.3 §3). Viiden äänen sarja 22 Suomen linnun pankista: 5 + 5 + 5 + 5 + 2 ilman
// toistoja, sitten pankin voi pelata uudelleen (uusi järjestys). Ensimmäinen ääni on talitiainen (sydäntalvella
// pihojen tutuin laulaja); laji pysyy salassa vastaukseen asti (kortissa ei nimeä eikä lajikuvaa). Vastauksen jälkeen
// heti Oikein!/Väärin!, oikea laji, kuva, Kuuntele uudelleen ja Seuraava ääni. Vain yksi ääni soi kerrallaan ja vain
// käyttäjän käynnistämänä (yhteiset.ts soita). Eteneminen säilyy tässä selaimessa (localStorage ln2-aani).
// Kortin yläosassa kauden oksisto ja tunnistamaton linnun siluetti (AaniMaisema, Heikki 21.12.2026).
// Kymmenen äänen äänivisa (/aanivisa/suomen-linnut) pysyy mukana linkkinä.
import { useEffect, useMemo, useRef, useState } from "react";
import type { AaniLaji } from "@/lib/luonto2/tyypit";
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import { rajausKuvalle } from "@/lib/luonto2/rajaukset";
import type { KausiAvain } from "@/lib/luonto2/kausi";
import { Kuva, kaksiSaraketta } from "./KorttiVisa";
import AaniMaisema from "./AaniMaisema";
import { useKausi } from "./Kausi";
import { kirjaa, kuunteleSoitinta, naytaNappi, pysayta, soita } from "./yhteiset";

const SARJA = 5;
const AVAIN = "ln2-aani";
const ALKULAJI = "talitiainen";

type Muisti = { kierros: number; jarjestys: string[]; kohta: number; vastaukset: Record<string, string> };

function jarjestys(pankki: AaniLaji[], kierros: number): string[] {
  const muut = sekoitaSiemenella(pankki.map((p) => p.tunniste).filter((t) => t !== ALKULAJI), siemen(`aani-${kierros}`));
  return kierros === 0 && pankki.some((p) => p.tunniste === ALKULAJI) ? [ALKULAJI, ...muut] : sekoitaSiemenella(pankki.map((p) => p.tunniste), siemen(`aani-${kierros}`));
}

function lue(pankki: AaniLaji[]): Muisti {
  try {
    const m = JSON.parse(localStorage.getItem(AVAIN) || "null") as Muisti | null;
    if (m && Array.isArray(m.jarjestys) && m.jarjestys.every((t) => pankki.some((p) => p.tunniste === t))) return m;
  } catch {
    /* ei muistia */
  }
  return { kierros: 0, jarjestys: jarjestys(pankki, 0), kohta: 0, vastaukset: {} };
}

export default function PaivanAani({ pankki, kausi: alkuKausi }: { pankki: AaniLaji[]; kausi: KausiAvain }) {
  const kausi = useKausi(alkuKausi);
  const [m, setM] = useState<Muisti>(() => ({ kierros: 0, jarjestys: jarjestys(pankki, 0), kohta: 0, vastaukset: {} }));
  const [soi, setSoi] = useState(false);
  const seuraavaRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setM(lue(pankki)), [pankki]);
  useEffect(() => {
    try {
      localStorage.setItem(AVAIN, JSON.stringify(m));
    } catch {
      /* estetty */
    }
  }, [m]);

  const laji = pankki.find((p) => p.tunniste === m.jarjestys[m.kohta]) ?? pankki[0];
  useEffect(() => kuunteleSoitinta((src) => setSoi(src === laji?.audio)), [laji?.audio]);
  useEffect(() => () => pysayta(), []);

  /* Vaihtoehdot: oikea + kolme samankaltaista (aanivisat.distractor_pool), järjestys lajista kiinteä. */
  const vaihtoehdot = useMemo(
    () => (laji ? sekoitaSiemenella([laji.laji, ...laji.harhauttimet.slice(0, 3)], siemen(`v-${laji.tunniste}`)) : []),
    [laji],
  );
  if (!laji) return null;

  const sarjaAlku = Math.floor(m.kohta / SARJA) * SARJA;
  const sarjaKoko = Math.min(SARJA, m.jarjestys.length - sarjaAlku);
  const sarjaNro = m.kohta - sarjaAlku + 1;
  const valinta = m.vastaukset[laji.tunniste] ?? null;
  const vastattu = valinta !== null;
  const ok = valinta === laji.laji;
  const sarjanOikeat = m.jarjestys.slice(sarjaAlku, sarjaAlku + sarjaKoko).filter((t) => {
    const l = pankki.find((p) => p.tunniste === t);
    return l && m.vastaukset[t] === l.laji;
  }).length;
  const sarjaValmis = vastattu && sarjaNro === sarjaKoko;
  const pankkiLoppu = sarjaValmis && sarjaAlku + sarjaKoko >= m.jarjestys.length;

  const vastaa = (x: string) => {
    if (vastattu) return;
    if (sarjaNro === 1) kirjaa({ tapahtuma: "aloitus", pelimuoto: "aanivisa", kohde: `luonto:paivan-aani:${sarjaAlku / SARJA + 1}` });
    const uudet = { ...m.vastaukset, [laji.tunniste]: x };
    setM({ ...m, vastaukset: uudet });
    if (sarjaNro === sarjaKoko) {
      const oikein = m.jarjestys.slice(sarjaAlku, sarjaAlku + sarjaKoko).filter((t) => uudet[t] === pankki.find((p) => p.tunniste === t)?.laji).length;
      kirjaa({ tapahtuma: "valmis", pelimuoto: "aanivisa", kohde: `luonto:paivan-aani:${sarjaAlku / SARJA + 1}`, oikein, yhteensa: sarjaKoko });
    }
    naytaNappi(seuraavaRef.current);
    requestAnimationFrame(() => naytaNappi(seuraavaRef.current));
  };
  const seuraava = () => {
    pysayta();
    if (pankkiLoppu) {
      const kierros = m.kierros + 1;
      setM({ kierros, jarjestys: jarjestys(pankki, kierros), kohta: 0, vastaukset: {} });
    } else setM({ ...m, kohta: m.kohta + 1 });
  };
  const kuuntele = () => (soi ? pysayta() : soita(laji.audio));

  return (
    <article className="ln-kortti ln-aani" id="paivan-aani" aria-label="Päivän ääni" data-soi={soi || undefined}>
      {/* Kauden oksisto ja tunnistamaton siluetti (AaniMaisema); desktopilla kuva täyttää kausikortin viereisen tilan. */}
      <div className="ln-aani-kuvaus">
        <AaniMaisema kausi={kausi} />
      </div>
      <div className="ln-kortti-sisus">
        <div className="ln-kortti-paa">
          <span className="ln-tunnus ln-tunnus--aani">♪ Päivän ääni</span>
          <span className="ln-laskuri">Ääni {sarjaNro}/{sarjaKoko} · {sarjanOikeat} oikein</span>
        </div>
        <h3 className="ln-aani-h">Kuka tuossa laulaa?</h3>
        <button type="button" className="ln-kuuntele" onClick={kuuntele} aria-pressed={soi}>
          <span aria-hidden="true">{soi ? "❚❚" : "▶"}</span> {soi ? "Pysäytä" : vastattu ? "Kuuntele uudelleen" : "Kuuntele"}
          <span className="ln-aalto" aria-hidden="true" data-soi={soi || undefined}>{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        </button>
        <div className="ln-vaihtoehdot" data-kaksi={kaksiSaraketta(vaihtoehdot) || undefined} role="group" aria-label="Mikä lintu laulaa?">
          {vaihtoehdot.map((x) => {
            const tila = !vastattu ? undefined : x === laji.laji ? "oikea" : x === valinta ? "vaara" : "muu";
            return (
              <button key={x} type="button" className="ln-vaihtoehto" data-tila={tila} data-valittu={(vastattu && x === valinta) || undefined} aria-disabled={vastattu || undefined} onClick={() => vastaa(x)}>
                <span>{x}</span>
                {tila === "oikea" && <span className="ln-merkki" aria-label="oikea vastaus">✓</span>}
                {tila === "vaara" && <span className="ln-merkki" aria-label="väärä vastaus">✗</span>}
              </button>
            );
          })}
        </div>
        <div className="ln-palaute" aria-live="polite">
          {vastattu && (
            <>
              <div className="ln-aani-vastaus">
                <Kuva src={laji.kuva} alt={laji.laji} rajaus={rajausKuvalle(laji.kuva)} className="ln-aani-kuva" />
                <div>
                  <p className="ln-tuomio" data-ok={ok || undefined}>{ok ? "Oikein!" : "Väärin!"} <span>{laji.laji}</span></p>
                  {laji.fakta && <p className="ln-selitys">{laji.fakta}</p>}
                </div>
              </div>
              {sarjaValmis && <p className="ln-sarja-tulos">Sarja {sarjaAlku / SARJA + 1}: {sarjanOikeat}/{sarjaKoko} oikein</p>}
              <button ref={seuraavaRef} type="button" className="tn-cta-lime ln-cta ln-seuraava" onClick={seuraava}>
                {pankkiLoppu ? "Pelaa linnut uudelleen" : sarjaValmis ? "Seuraavat 5 ääntä" : "Seuraava ääni"} <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </div>
        <a className="ln-kokoelmalinkki" href="/aanivisa/suomen-linnut">Äänivisa: 10 linnun laulua →</a>
      </div>
    </article>
  );
}
