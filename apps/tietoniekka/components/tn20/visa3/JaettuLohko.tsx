"use client";
// JAETTU LOHKO (visasivun uudistus, Heikki 25.12.2026): Samasta aiheesta, Ajankohtaista nyt, Tietoniekka suosittelee ja
// Selaa aiheittain. Kun kävijä tulee yhteen visaan, hän tulee Tietoniekkaan. Sama lohko ennen peliä ja tuloksen alla;
// järjestys ja palstat visa3.css:ssä. Päivän tieto haetaan selaimessa kerran (/api/visasivu/paiva), kun lohko on tulossa
// näkyviin; pelatut ja tulokset luetaan selaimen muistista.
import { useEffect, useMemo, useState } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { katko } from "@/lib/kokoelmat/data";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { paivanVisaAvain, type PaivanVisaTulos } from "@/lib/paivanVisa";
import { PELATTU_TAPAHTUMA, luePelatut } from "@/lib/pelatutPelit";
import { pieniKuva } from "@/lib/pieniKuva";
import { lueTulokset } from "@/lib/visaTulokset";
import { NOSTOJA } from "@/lib/suositukset/suosittelee";
import type { Paiva3, Paivarivi3, Peli3, Samasta3, Suosittelu3, Tietopeli3 } from "@/lib/visa3/tyypit";
import { KorttiKehote } from "../runko3/Pelattu";
import { Promokortti } from "../runko3/Mainospaikka";
import TuplaPromo from "../runko3/TuplaPromo";
import { KerrostaloTaide, paivanHref, useKerrostalo, uusiKortteliHref } from "./KerrostaloLauta";
import KokeileTaide from "./KokeileTaide";
import { useLahella } from "./nakyviin";

export type Paikka3 = "alku" | "tulos";
/** Seurannan lähde: "visasivu3:samasta-visa:alku" (≤ 60 merkkiä, lib/seuranta.ts). */
const entry = (mika: string, paikka: Paikka3) => `visasivu3:${mika}:${paikka}`;

/* ── Päivän tieto: yksi haku sivulatausta kohden ── */
let haku: { iso: string; lupaus: Promise<Paiva3 | null> } | null = null;
function haePaiva(): Promise<Paiva3 | null> {
  const { iso } = helsinginPaiva();
  if (haku?.iso !== iso) haku = { iso, lupaus: fetch(`/api/visasivu/paiva?pv=${iso}`).then((r) => (r.ok ? (r.json() as Promise<Paiva3>) : null)).catch(() => null) };
  return haku.lupaus;
}
/** undefined = ei vielä haettu, null = haku ei onnistunut. */
function usePaiva(nyt: boolean) {
  const [paiva, setPaiva] = useState<Paiva3 | null | undefined>(undefined);
  useEffect(() => {
    if (!nyt) return;
    let elossa = true;
    void haePaiva().then((p) => { if (elossa) setPaiva(p); });
    return () => { elossa = false; };
  }, [nyt]);
  return paiva;
}

/* ── Samasta aiheesta: moottorin lista (lib/visa3/samasta.ts) ── */
const VISOJA = 6;
export function Samasta({ d, paikka, pois = [] }: { d: Samasta3; paikka: Paikka3; /** Visat, jotka näkyvät sivulla jo muualla. */ pois?: string[] }) {
  const [pelatut, setPelatut] = useState<Set<string>>(new Set());
  useEffect(() => {
    const lue = () => setPelatut(luePelatut());
    lue();
    window.addEventListener(PELATTU_TAPAHTUMA, lue);
    window.addEventListener("pageshow", lue);
    return () => { window.removeEventListener(PELATTU_TAPAHTUMA, lue); window.removeEventListener("pageshow", lue); };
  }, []);
  const visat = d.visat.filter((v) => !pelatut.has(v.id) && !pois.includes(v.id)).slice(0, VISOJA);
  if (!visat.length && !d.pelit.length) return null;
  const visaosa = visat.length > 0 && (
    <div className="kr3-visat" data-auki="" data-tn-entry={entry("samasta-visa", paikka)}>
      {visat.map((v) => (
        <a key={v.id} className="kr3-visa" href={v.href}>
          <span className="kr3-kuva">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {v.kuva && <img src={pieniKuva(v.kuva)} alt="" loading="lazy" decoding="async" style={v.kuvaPos ? { objectPosition: v.kuvaPos } : undefined} />}
          </span>
          <h3 className="kr3-visa-nimi">{katko(v.nimi)}</h3>
          <KorttiKehote id={v.id} />
        </a>
      ))}
    </div>
  );
  const peliosa = d.pelit.map((p) => (
    <a key={p.id} className="v3-rivi v3-rivi--peli" href={p.href} data-tn-entry={entry("samasta-peli", paikka)}>
      <span><span className="v3-rivi-k">{p.nimi}</span><span className="v3-rivi-t">{katko(p.teksti)}</span></span>
      <span className="kr3-go">Pelaa →</span>
    </a>
  ));
  return (
    <section className="v3-osio v3-samasta" aria-labelledby="v3-samasta-h">
      <div className="kr3-otsake"><h2 id="v3-samasta-h" className="kr3-h2">Samasta aiheesta</h2></div>
      <div className="v3-samasta-sis">{paikka === "tulos" ? <>{peliosa}{visaosa}</> : <>{visaosa}{peliosa}</>}</div>
      <a className="kr3-kaikki" href={d.linkki.href} data-tn-entry={entry("kokoelma", paikka)}>{d.linkki.teksti} <span aria-hidden="true">→</span></a>
    </section>
  );
}

/* ── Ajankohtaista nyt: päivän visa, synttärit, tapahtumat ja päivän pelit ── */
type Rivi = Paivarivi3 & { avain: string; tulos: string | null; laji?: Peli3 };
const TAPAHTUMIA = 2;

function paivanRivit(p: Paiva3, visaId: string, polku: string | null): Rivi[] {
  const muisti = <T,>(avain: string): T | null => { try { return JSON.parse(localStorage.getItem(avain) ?? "null") as T | null; } catch { return null; } };
  const tulokset = lueTulokset();
  const rivit: Rivi[] = [];
  if (p.visa && p.visa.quizId !== visaId) {
    const t = muisti<PaivanVisaTulos>(paivanVisaAvain(p.iso));
    rivit.push({ ...p.visa, avain: "paivanvisa", tulos: t && t.quizId === p.visa.quizId ? `${t.oikein}/${t.yhteensa}` : null });
  }
  if (p.sankari && p.sankari.quizId !== visaId) {
    const t = tulokset[p.sankari.quizId];
    rivit.push({ ...p.sankari, avain: "synttarit", tulos: t ? `${t.right}/${t.total}` : null });
  }
  p.tapahtumat.filter((t) => !polku || !t.href.startsWith(polku)).slice(0, TAPAHTUMIA).forEach((t) => rivit.push({ ...t, avain: "tapahtuma", tulos: null }));
  if (p.saa) {
    const pisteet = muisti<Record<string, { p?: unknown }>>("tn_saaniekka")?.[p.saa.tunnus]?.p;
    rivit.push({ ...p.saa, avain: "saaniekka", laji: "saaniekka", tulos: typeof pisteet === "number" ? `${pisteet} p` : null });
  }
  if (p.kelikamera) rivit.push({ ...p.kelikamera, avain: "kelikamera", laji: "kelikamera", tulos: muisti(`tn-kk-${p.iso}`) ? "Pelattu" : null });
  return rivit;
}

export function Ajankohtaista({ visaId, polku, paikka, pois }: { visaId: string; /** Visan osoite: sivun oma visa ei ole rivinä. */ polku: string | null; paikka: Paikka3; /** Pelit, jotka ovat jo Samasta aiheesta -osiossa. */ pois: Peli3[] }) {
  const [ref, lahella] = useLahella<HTMLElement>();
  const paiva = usePaiva(lahella);
  const [n, setN] = useState(0);
  useEffect(() => {
    const uusi = () => setN((x) => x + 1);
    window.addEventListener("pageshow", uusi);
    return () => window.removeEventListener("pageshow", uusi);
  }, []);
  const poissa = pois.join();
  const rivit = useMemo(
    () => (paiva ? paivanRivit(paiva, visaId, polku).filter((r) => !r.laji || !poissa.split(",").includes(r.laji)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- n: tulokset luetaan uudelleen, kun kävijä palaa sivulle
    [paiva, visaId, polku, poissa, n],
  );
  if (paiva === null || (paiva && !rivit.length)) return null;
  return (
    <section ref={ref} className="v3-osio v3-tanaan" aria-labelledby="v3-tanaan-h" aria-busy={!paiva || undefined}>
      <div className="v3-tanaan-paa"><h2 id="v3-tanaan-h">Ajankohtaista nyt</h2><span>{paiva?.pvm}</span></div>
      <div className="v3-tanaan-rivit">
        {rivit.map((r) => (
          <a key={r.href} className="v3-rivi" href={r.href} data-tn-entry={entry(`ajankohtaista-${r.avain}`, paikka)}>
            <span><span className="v3-rivi-k">{r.nimi}</span><span className="v3-rivi-t">{katko(r.teksti)}</span></span>
            {r.tulos ? <span className="kr3-go kr3-pelattu"><span aria-hidden="true">✓ </span><span className="kr3-sr">Pelattu, </span>{r.tulos}</span> : <span className="kr3-go">Pelaa →</span>}
          </a>
        ))}
      </div>
    </section>
  );
}

/* ── Tietoniekka suosittelee: toimituksen lista (lib/suositukset/suosittelee.ts) promokirjaston korteilla ── */
/* Kortit ovat myös promokirjastossa (/kirjasto). */
export function TietopeliKortti({ p, entry }: { p: Tietopeli3; entry: string }) {
  return (
    <a className="v3-kokeile-kortti" href={p.href} data-tn-entry={entry}>
      <span className="v3-kokeile-kuva"><KokeileTaide p={p} /></span>
      <span className="v3-kokeile-teksti">
        <span className="v3-kokeile-k">{p.nimi}</span>
        <span className="v3-kokeile-t">{katko(p.otsikko)}</span>
        <span className="v3-nappi">Pelaa <span aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}

export function KerrostaloKokeile({ iso, nyt = true, entry }: { iso: string; nyt?: boolean; entry: string }) {
  const talo = useKerrostalo(iso, nyt);
  return (
    <a
      className="v3-kokeile-kortti"
      href={paivanHref(iso)}
      data-tn-entry={entry}
      onClick={(e) => {
        if (talo.ratkaistu) e.currentTarget.href = uusiKortteliHref();
        kirjaaAly("banneri_klikkaus", { peli: "kerrostalokyttaaja", lahde: "banneri", nappi: "ala-rakentaa" });
      }}
    >
      <span className="v3-kokeile-kuva"><KerrostaloTaide tila={talo} /></span>
      <span className="v3-kokeile-teksti">
        <span className="v3-kokeile-k">Kerrostalokyttääjä <span className="v3-merkki">Älypeli · ei vaadi tietoa</span></span>
        <span className="v3-kokeile-t">Rakenna niin, ettei Mikko näe</span>
        <span className="v3-nappi">{talo.ratkaistu ? "Arvo uusi kortteli" : talo.talot.length ? "Jatka" : "Pelaa"} <span aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}

const EI_ELAVIA = { saaniekka: null, kelikamera: null };

function Nosto({ s, iso, nyt, lahde }: { s: Suosittelu3; iso: string; nyt: boolean; lahde: string }) {
  switch (s.kohde) {
    case "aikamatka": return <div className="kr3-mainos v3-mainos" data-tn-entry={lahde}><Promokortti promo={s.promo} elavat={EI_ELAVIA} entry={lahde} /></div>;
    case "tupla": return <div className="v3-tupla" data-tn-entry={lahde}><TuplaPromo aihe={s.promo.lause} href={s.promo.href} muoto="kapea" /></div>;
    case "kerrostalokyttaaja": return <KerrostaloKokeile iso={iso} nyt={nyt} entry={lahde} />;
    default: return <TietopeliKortti p={s.peli} entry={lahde} />;
  }
}

export function Suosittelee({ paikka, pois }: { paikka: Paikka3; /** Pelit, jotka ovat jo Samasta aiheesta -osiossa. */ pois: Peli3[] }) {
  const [ref, lahella] = useLahella<HTMLElement>();
  const paiva = usePaiva(lahella);
  const nostot = (paiva?.suosittelee ?? []).filter((s) => !(pois as string[]).includes(s.kohde)).slice(0, NOSTOJA);
  if (paiva === null || (paiva && !nostot.length)) return null;
  return (
    <section ref={ref} className="v3-osio v3-kokeile" aria-labelledby="v3-kokeile-h" aria-busy={!paiva || undefined}>
      <div className="kr3-otsake"><h2 id="v3-kokeile-h" className="kr3-h2">Tietoniekka suosittelee</h2></div>
      <div className="v3-kokeile-kortit">
        {paiva && nostot.map((s) => <Nosto key={s.kohde} s={s} iso={paiva.iso} nyt={lahella} lahde={entry(`suosittelee-${s.kohde}`, paikka)} />)}
      </div>
    </section>
  );
}

/* ── Selaa aiheittain: etusivun aihetiilet pienenä ── */
export function Aiheet({ paikka, oma }: { paikka: Paikka3; /** Visan oman kokoelman sivu jää pois. */ oma: string }) {
  const aiheet = KOKOELMA_KORTIT.filter((k) => k.avoin !== false && k.href !== oma).slice(0, 6);
  return (
    <section className="v3-osio" aria-labelledby="v3-aiheet-h" data-tn-entry={entry("aihe", paikka)}>
      <div className="kr3-otsake"><h2 id="v3-aiheet-h" className="kr3-h2">Selaa aiheittain</h2></div>
      <div className="v3-aiheet">
        {aiheet.map((k) => (
          <a key={k.slug} className="v3-aihe" href={k.href}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="kr3-kuva"><img src={pieniKuva(k.img)} alt="" loading="lazy" decoding="async" style={k.pos ? { objectPosition: k.pos } : undefined} /></span>
            <span>{k.nimi}</span>
          </a>
        ))}
      </div>
      <div className="v3-aiheet-linkit">
        <a className="kr3-kaikki" href="/kokoelmat">Kaikki aiheet <span aria-hidden="true">→</span></a>
        <a className="kr3-kaikki" href="/#tn-es-pelit-h">Pelimuodot <span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}
