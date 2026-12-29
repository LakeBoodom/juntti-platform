"use client";
// KUMPI? · KOLME ELÄMÄÄ (Claude Design, lukittu 29.12.2026) — 15 paria kolmessa erässä (Helppo, Tiukka, Hiuksenhieno),
// kolme elämää, mitalit viiden, kymmenen ja viidentoista parin jälkeen. Virheetön erä palauttaa yhden elämän.
// Napautus kortista → luvut kasvavat yhteisellä asteikolla 750 ms → tuomio → seuraava pari 1,5 s (oikea) tai 2,2 s (väärä)
// kuluttua, napautus mihin tahansa ohittaa viiveen. Väärä vastaus vie elämän, ja peli jatkuu, kunnes elämät loppuvat.
// Pari on selvitetty, kun sen jälkeen on elämiä jäljellä: viimeisen elämän vienyt pari ei nosta tulosta.
// Mitat ja ajat kumpi3.css:ssä ja alla; tekstien koko lasketaan pisimmästä sanasta (KORTTISÄÄNTÖ), ei mittauksesta.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import type { SkPaikka } from "@/components/tn20/seuraavaksi/SeuraavaksiRivi";
import { kirjaaKierrosValmis, kirjaaVastaus, plausible, type Pelitapa } from "@/lib/kumpi/kirjaus";
import { ELAMIA, ERASSA, ERAT, MITALIT, MITALIVARIT, PAREJA } from "@/lib/kumpi/mitalit";
import { kirjaaEnnatys, luePaivanTulos, tallennaPaivanTulos } from "@/lib/kumpi/tallennus";
import type { Mittari, PeliPari } from "@/lib/kumpi/tyypit";
import { kirjaaAloitus, kirjaaValmis as kirjaaPeliValmis } from "@/lib/pelimittaus";
import { merkitsePeliPelatuksi } from "@/lib/pelatutPelit";
import KumpiLoppu, { type AiheLinkki } from "./KumpiLoppu";
import PeliPalkki, { pisinSana, type PelinAihe } from "./PeliPalkki";
import { Aihekuvake, Aihekuviokaista, Laatta, Mitali, Sydan, Viivakuva } from "./Kuviot";
import "./kumpi3.css";

const LUVUT_MS = 750;
const VIIVE = { oikea: 1500, vaara: 2200 };
const POISTUMINEN_MS = 170;
const ERAN_ALKU_MS = 1300;
const MITALI_MS = 1900;
/** Paljastuksen jälkeen tuplanapautus ei saa ohittaa tuomiota. */
const TUPLANAPAUTUS_MS = 400;
const TAVOITE = ["Viisi paria pronssiin", "Viisi paria hopeaan", "Viisi paria kultaan"];

const vahennettyLiike = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const rajaa = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

type Nakyma =
  | { vaihe: "alku"; era: number }
  | { vaihe: "pari" }
  | { vaihe: "mitali"; taso: 0 | 1; elama: boolean }
  | { vaihe: "loppu"; n: number; edellinen: number | null };

export default function KumpiPeli({ parit, aihe, siemen, polku, pelitapa = "kierros", pvm, alkuValinta = null, seuraavat, aiheet }: {
  parit: PeliPari[];
  aihe: PelinAihe;
  siemen: string;
  /** Pelin osoite ("/kumpi/jaakiekko", "/kumpi/paivan"): uusi peli ja jaettava linkki. */
  polku: string;
  pelitapa?: Pelitapa;
  /** Päivän Kumpi?: Helsingin päivä. Tulos säilyy selaimessa, ja saman päivän uusi käynti näyttää sen. */
  pvm?: string;
  /** Kokoelman kortissa tehty valinta ensimmäiseen pariin: peli alkaa sen paljastuksesta. */
  alkuValinta?: 0 | 1 | null;
  seuraavat: SkPaikka[];
  /** Loppunäkymän muut aiheet (enintään kuusi). */
  aiheet: AiheLinkki[];
}) {
  const paivan = pelitapa === "paivan";
  const [nakyma, setNakyma] = useState<Nakyma>(alkuValinta === null ? { vaihe: "alku", era: 0 } : { vaihe: "pari" });
  const [i, setI] = useState(0);
  const [valinta, setValinta] = useState<0 | 1 | null>(null);
  /** Paljastuksen eteneminen 0–1 ja sen valmistuminen (tuomio, elämän menetys, eromerkki). */
  const [k, setK] = useState(0);
  const [valmis, setValmis] = useState(false);
  const [ulos, setUlos] = useState(false);
  const [elamat, setElamat] = useState(ELAMIA);
  const [tarkistettu, setTarkistettu] = useState(!paivan);
  const osumat = useRef<boolean[]>([]);
  const ajastin = useRef<ReturnType<typeof setTimeout> | null>(null);
  const kehys = useRef(0);
  const alku = useRef(0);
  const valittu = useRef(0);
  const fokusKorteissa = useRef(false);
  const kysRef = useRef<HTMLHeadingElement>(null);

  const q = parit[i];
  const osui = valinta === q.oikea;

  useLayoutEffect(() => {
    if (!paivan || !pvm) return;
    const t = luePaivanTulos(pvm);
    if (t) setNakyma({ vaihe: "loppu", n: t.n, edellinen: null });
    setTarkistettu(true);
  }, [paivan, pvm]);

  const aloitettu = useRef(false);
  useEffect(() => {
    if (!tarkistettu || nakyma.vaihe === "loppu" || aloitettu.current) return;
    aloitettu.current = true;
    plausible("kumpi_start", { pelitapa, teema: aihe.slug });
  }, [tarkistettu, nakyma.vaihe, pelitapa, aihe.slug]);

  useEffect(() => () => {
    if (ajastin.current) clearTimeout(ajastin.current);
    cancelAnimationFrame(kehys.current);
  }, []);

  // Seuraavien parien kuvat valmiiksi, jotta laatta ei välähdä tyhjänä.
  useEffect(() => {
    for (const p of parit.slice(i + 1, i + 3)) for (const l of p.laatat ?? []) if (l.laji === "kuva") new Image().src = l.src;
  }, [i, parit]);

  useEffect(() => {
    if (nakyma.vaihe !== "pari" || valinta !== null) return;
    alku.current = performance.now();
    if (fokusKorteissa.current) kysRef.current?.focus({ preventScroll: true });
  }, [i, nakyma.vaihe, valinta]);

  const lopeta = useCallback((n: number) => {
    const edellinen = paivan ? null : kirjaaEnnatys(aihe.slug, n);
    if (paivan && pvm) tallennaPaivanTulos({ pvm, n });
    setNakyma({ vaihe: "loppu", n, edellinen });
    plausible("kumpi_finish", { pelitapa, teema: aihe.slug, tulos: n });
    kirjaaKierrosValmis();
    kirjaaPeliValmis("kumpi", `${pelitapa}:${aihe.slug}`, { oikein: osumat.current.filter(Boolean).length, yhteensa: PAREJA });
    merkitsePeliPelatuksi(`kumpi:${aihe.slug}`);
    window.scrollTo({ top: 0 });
  }, [paivan, pvm, pelitapa, aihe.slug]);

  /** Seuraava näkymä: pari, mitali, erän alku tai loppu. Ajastin tai napautus. */
  const eteenpain = useCallback(() => {
    // Napautus laskennan tai poistumisen aikana ei saa perua niiden ajastinta: peli jäisi jumiin.
    if (nakyma.vaihe === "loppu" || (nakyma.vaihe === "pari" && (!valmis || ulos))) return;
    if (ajastin.current) clearTimeout(ajastin.current);
    const vaihda = (n: Nakyma) => { setUlos(false); setNakyma(n); };
    if (nakyma.vaihe === "alku") return vaihda({ vaihe: "pari" });
    if (nakyma.vaihe === "mitali") return vaihda({ vaihe: "alku", era: nakyma.taso + 1 });
    fokusKorteissa.current = !!document.activeElement?.closest(".k3-kortit");
    setUlos(true);
    ajastin.current = setTimeout(() => {
      if (elamat === 0) return lopeta(i);
      if (i + 1 >= PAREJA) return lopeta(PAREJA);
      setI(i + 1);
      setValinta(null);
      setK(0);
      setValmis(false);
      if ((i + 1) % ERASSA) return vaihda({ vaihe: "pari" });
      const elama = elamat < ELAMIA && osumat.current.slice(-ERASSA).every(Boolean);
      if (elama) setElamat(elamat + 1);
      vaihda({ vaihe: "mitali", taso: (i + 1 === ERASSA ? 0 : 1), elama });
    }, vahennettyLiike() ? 0 : POISTUMINEN_MS);
  }, [nakyma, valmis, ulos, elamat, i, lopeta]);

  const eteenpainRef = useRef(eteenpain);
  eteenpainRef.current = eteenpain;
  // Väliruudut ja tuomio etenevät itsestään.
  useEffect(() => {
    if (!tarkistettu) return;
    const ms = nakyma.vaihe === "alku" ? ERAN_ALKU_MS : nakyma.vaihe === "mitali" ? MITALI_MS : nakyma.vaihe === "pari" && valmis ? (osui ? VIIVE.oikea : VIIVE.vaara) : 0;
    if (!ms) return;
    ajastin.current = setTimeout(() => eteenpainRef.current(), ms);
    return () => { if (ajastin.current) clearTimeout(ajastin.current); };
  }, [nakyma, valmis, osui, tarkistettu]);

  /** esivalinta = kokoelman kortissa annettu vastaus: ei kirjata vastauksiin (vastausaika vääristäisi tilastot). */
  const valitse = (ix: 0 | 1, esivalinta = false) => {
    if (nakyma.vaihe !== "pari" || valinta !== null) return;
    valittu.current = performance.now();
    setValinta(ix);
    const oikein = ix === q.oikea;
    osumat.current = [...osumat.current, oikein];
    if (!esivalinta) kirjaaVastaus(q, pelitapa, ix, performance.now() - alku.current, i + 1);
    if (i === 0) kirjaaAloitus("kumpi", `${pelitapa}:${aihe.slug}`);
    const tuomio = () => { setK(1); setValmis(true); if (!oikein) setElamat((e) => e - 1); };
    if (vahennettyLiike() || !q.mittari.laji) return tuomio();
    const t0 = performance.now();
    const askel = (t: number) => {
      const x = rajaa((t - t0) / LUVUT_MS, 0, 1);
      if (x >= 1) return;
      setK(1 - (1 - x) ** 3);
      kehys.current = requestAnimationFrame(askel);
    };
    kehys.current = requestAnimationFrame(askel);
    // Tuomio ajastimella: taustavälilehdessä animaatiokehykset pysähtyvät, mutta peli ei saa jäädä kesken.
    ajastin.current = setTimeout(() => { cancelAnimationFrame(kehys.current); tuomio(); }, LUVUT_MS);
  };
  const valitseRef = useRef(valitse);
  valitseRef.current = valitse;

  const alkuTehty = useRef(false);
  useEffect(() => {
    if (alkuValinta === null || alkuTehty.current) return;
    alkuTehty.current = true;
    valitseRef.current(alkuValinta, true);
  }, [alkuValinta]);

  if (nakyma.vaihe === "loppu") {
    return <KumpiLoppu n={nakyma.n} edellinen={nakyma.edellinen} aihe={aihe} siemen={siemen} polku={polku} pelitapa={pelitapa} seuraavat={seuraavat} aiheet={aiheet} />;
  }

  const era = Math.floor(i / ERASSA);
  const napautus = () => { if (performance.now() - valittu.current > TUPLANAPAUTUS_MS) eteenpain(); };
  const kultapari = nakyma.vaihe === "pari" && i === PAREJA - 1;
  const selvitetty = i + (nakyma.vaihe === "pari" && valmis && elamat > 0 ? 1 : 0);
  const merkinta = nakyma.vaihe === "alku" ? "" : nakyma.vaihe === "mitali" ? `${ERAT[nakyma.taso]} ${ERASSA}/${ERASSA}` : kultapari ? "Kultapari" : `${ERAT[era]} ${(i % ERASSA) + 1}/${ERASSA}`;
  const [a, b] = q.vaihtoehdot;
  const tuomioteksti = valmis ? `${osui ? "Oikein." : "Väärin."} ${q.mittari.laji ? `${a.nimi} ${q.mittari.arvot[0]}, ${b.nimi} ${q.mittari.arvot[1]}. ${q.mittari.ero}.` : q.fakta}${osui ? "" : ` Elämiä jäljellä ${elamat}.`}` : "";

  return (
    <PeliKehys iho="tumma" className="k3">
      <div className="k3-runko" data-odottaa={!tarkistettu || undefined}>
        <PeliPalkki aihe={aihe} paivan={paivan}>
          <span className="k3-elamat" role="img" aria-label={`${elamat} ${elamat === 1 ? "elämä" : "elämää"} jäljellä`}>
            {Array.from({ length: ELAMIA }, (_, j) => (
              <Sydan key={j} taysi={j < elamat} className={valmis && !osui && j === elamat ? "k3-sydan-pois" : nakyma.vaihe === "mitali" && nakyma.elama && j === elamat - 1 ? "k3-sydan-takaisin" : undefined} />
            ))}
          </span>
        </PeliPalkki>
        <div className="k3-rivi">
          <span className="k3-merkinta" data-kulta={kultapari || undefined}>{merkinta}</span>
          <span className="k3-jana" role="img" aria-label={`${selvitetty} paria selvitetty viidestätoista`}>
            {Array.from({ length: PAREJA }, (_, s) => (
              <Pykala key={s} tila={s < selvitetty ? "pelattu" : nakyma.vaihe === "pari" && s === i ? "nyt" : "tuleva"} mitali={s % ERASSA === ERASSA - 1 ? { vari: MITALIVARIT[(s + 1) / ERASSA - 1], saavutettu: selvitetty > s } : null} />
            ))}
          </span>
        </div>
        <main id="main" className="k3-alue" data-vali={nakyma.vaihe !== "pari" || undefined} onClick={napautus}>
          <div className="k3-kaista" aria-hidden="true"><Aihekuviokaista kuvio={aihe.kuvio} /></div>
          {nakyma.vaihe === "pari" ? (
            <div key={i} className="k3-peli" data-ulos={ulos || undefined}>
              {q.mittari.sarja ? <p className="k3-sarja" data-pilleri={aihe.kuvio === "yleis" || undefined}>{q.mittari.ikoni ? <Viivakuva d={q.mittari.ikoni} koko={16} /> : null}{q.mittari.sarja}</p> : null}
              <h2 ref={kysRef} tabIndex={-1} className="k3-kysymys" style={{ "--sana": pisinSana(q.lause) } as CSSProperties}>{q.lause}</h2>
              <div className="k3-kortit" role="group" aria-label="Vaihtoehdot">
                {([0, 1] as const).map((ix) => {
                  const oikea = ix === q.oikea, oma = valinta === ix;
                  const nimi = q.vaihtoehdot[ix].nimi;
                  return (
                    <button
                      key={ix} type="button" className="k3-kortti" aria-disabled={valinta !== null}
                      data-tila={!valmis ? (valinta === null ? undefined : "auki") : oikea ? "oikea" : oma ? "vaara" : "muu"}
                      data-oma={(valmis && oma) || undefined}
                      data-ilman={!q.laatat || undefined}
                      onClick={(e) => { if (valinta === null) { e.stopPropagation(); valitse(ix); } }}
                    >
                      {q.laatat ? <Laatta laatta={q.laatat[ix]} ikoni={q.mittari.ikoni} /> : null}
                      <span className="k3-tiedot">
                        <span className="k3-nimi" data-pitka={nimi.length > 30 || undefined} style={{ "--sana": pisinSana(nimi) } as CSSProperties}>{nimi}</span>
                        <Arvo mittari={q.mittari} ix={ix} k={k} kaynnissa={valinta !== null} />
                      </span>
                      {q.mittari.laji === "palkki" ? <Palkki mittari={q.mittari} ix={ix} k={k} /> : q.mittari.laji === "akseli" ? <Akseli mittari={q.mittari} ix={ix} k={k} kaynnissa={valinta !== null} valmis={valmis} /> : null}
                      {valmis && (oikea || oma) ? (
                        <span className="k3-merkki" role="img" aria-label={oikea ? "Oikea vastaus" : "Väärä vastaus"}><Viivakuva d={oikea ? "M5 12.5l4.5 4.5L19 7.5" : "M6 6l12 12M18 6L6 18"} koko={16} paksuus={3.6} /></span>
                      ) : null}
                    </button>
                  );
                })}
                <span className="k3-vai" data-ero={(valmis && !!q.mittari.ero) || undefined}>{valmis && q.mittari.ero ? q.mittari.ero : "vai"}</span>
              </div>
            </div>
          ) : (
            <div className="k3-vali" key={nakyma.vaihe}>
              {nakyma.vaihe === "alku" ? (
                <>
                  <span className="k3-vali-ikoni"><Aihekuvake kuvio={aihe.kuvio} koko={56} paksuus={1.8} /></span>
                  <p className="k3-vali-era">{paivan ? "Päivän Kumpi?" : aihe.nimi} · Erä {nakyma.era + 1}/3</p>
                  <h2 className="k3-vali-nimi">{ERAT[nakyma.era]}</h2>
                  <p className="k3-vali-tavoite"><Mitali taso={nakyma.era as 0 | 1 | 2} />{TAVOITE[nakyma.era]}</p>
                </>
              ) : (
                <>
                  <Mitali taso={nakyma.taso} className="k3-leima" />
                  <h2 className="k3-vali-mitali">{MITALIT[nakyma.taso]} varmistettu</h2>
                  {nakyma.elama ? <p className="k3-vali-elama"><Sydan taysi />Virheetön erä: elämä takaisin</p> : null}
                </>
              )}
            </div>
          )}
          <p className="k3-sr" aria-live="polite">{tuomioteksti}</p>
        </main>
      </div>
    </PeliKehys>
  );
}

function Pykala({ tila, mitali }: { tila: "pelattu" | "nyt" | "tuleva"; mitali: { vari: string; saavutettu: boolean } | null }) {
  return (
    <>
      <span className="k3-pykala" data-tila={tila} />
      {mitali ? (
        <svg width="16" height="24" viewBox="0 0 16 24"><path d="M2.5 1.5l5.5 9 5.5-9" fill="none" stroke={mitali.vari} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="8" cy="16" r="5.5" fill={mitali.saavutettu ? mitali.vari : "#131109"} stroke={mitali.vari} strokeWidth="2.2" /></svg>
      ) : null}
    </>
  );
}

/* ─── Paljastus: arvo, palkki ja akseli ────────────────────────────── */

const LUKU = /\d[\d\u00a0]*(?:,\d+)?/;

/** Arvo kesken laskennan: tekstin ensimmäinen luku korvataan kasvavalla luvulla, yksikkö ja desimaalit pysyvät. */
function laskeva(teksti: string, osuus: number): string {
  return teksti.replace(LUKU, (l) => {
    const [koko, des = ""] = l.split(",");
    const [a, b] = (Number(`${koko.replace(/\u00a0/g, "")}.${des || 0}`) * osuus).toFixed(des.length).split(".");
    return `${a.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}${b ? `,${b}` : ""}`;
  });
}

const RAJA = 0.04;
/** Pisteiden paikat akselilla: varhaisempi ja myöhempi, vähintään 3 % väliä. */
function paikat({ v, rajat }: Mittari) {
  const { alku, loppu } = rajat!;
  const paikka = (x: number) => rajaa((x - alku) / (loppu - alku || 1), RAJA, 1 - RAJA);
  const eka = paikka(Math.min(...v!));
  return { eka, toka: Math.max(paikka(Math.max(...v!)), eka + 0.03) };
}

function Arvo({ mittari: m, ix, k, kaynnissa }: { mittari: Mittari; ix: 0 | 1; k: number; kaynnissa: boolean }) {
  const valmisArvo = m.arvot[ix];
  let teksti = "?";
  if (kaynnissa) {
    teksti = valmisArvo;
    if (k < 1 && m.v && m.laji === "palkki") teksti = m.v[ix] ? laskeva(valmisArvo, Math.min(1, (k * Math.max(...m.v)) / m.v[ix])) : valmisArvo;
    if (k < 1 && m.v && m.laji === "akseli") {
      const { alku, loppu } = m.rajat!;
      const vuosi = Math.round(alku + rajaa((k * paikat(m).toka - RAJA) / (1 - 2 * RAJA), 0, 1) * (loppu - alku));
      teksti = vuosi >= m.v[ix] ? valmisArvo : valmisArvo.replace(LUKU, String(vuosi));
    }
  }
  return <span className="k3-arvo" data-teksti={!m.laji || undefined} data-odottaa={!kaynnissa || undefined} style={{ "--merkkeja": valmisArvo.length } as CSSProperties}>{teksti}</span>;
}

/** Yhteinen asteikko: pienempi arvo pysähtyy ensin, suuremman loppuosa kasvaa kultaisena eron siivuna. */
function Palkki({ mittari: { v }, ix, k }: { mittari: Mittari; ix: 0 | 1; k: number }) {
  const suurin = Math.max(...v!), pienin = Math.min(...v!);
  const osuus = Math.min(0.96, pienin > 0 ? Math.max(0.03, pienin / suurin) : 0);
  const suurempi = v![ix] === suurin && v![0] !== v![1];
  return (
    <span className="k3-mittari" aria-hidden="true">
      <span className="k3-tumma" style={{ transform: `scaleX(${v![ix] === 0 ? 0 : Math.min(osuus, k)})` }} />
      {suurempi ? <span className="k3-siivu" style={{ left: `${osuus * 100}%`, transform: `scaleX(${rajaa((k - osuus) / (1 - osuus), 0, 1)})` }} /> : null}
    </span>
  );
}

function Akseli({ mittari: m, ix, k, kaynnissa, valmis }: { mittari: Mittari; ix: 0 | 1; k: number; kaynnissa: boolean; valmis: boolean }) {
  const { eka, toka } = paikat(m);
  const kursori = k * toka;
  const oma = m.v![ix] === Math.min(...m.v!) ? eka : toka;
  return (
    <span className="k3-akseli">
      <span>{m.rajat!.alkuTeksti}</span>
      <span className="k3-akseli-jana" aria-hidden="true">
        <span className="k3-vali-kulta" style={{ left: `${eka * 100}%`, width: `${(toka - eka) * 100}%`, transform: `scaleX(${rajaa((kursori - eka) / (toka - eka), 0, 1)})` }} />
        <span className="k3-piste" data-toinen style={{ left: `${(oma === eka ? toka : eka) * 100}%`, opacity: valmis ? 1 : 0 }} />
        <span className="k3-piste" style={{ left: `${oma * 100}%`, opacity: kaynnissa && kursori >= oma - 0.001 ? 1 : 0 }} />
      </span>
      <span>{m.rajat!.loppuTeksti}</span>
    </span>
  );
}
