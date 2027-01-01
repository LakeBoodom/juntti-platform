"use client";
// JAETTU LOHKO (visasivun uudistus, Heikki 25.12.2026, asettelu 27.12.2026): Pelaa myös nämä, sisaraiheen visat, Ajankohtaista
// nyt, Tietoniekka suosittelee ja Lisää pelattavaa. Kun kävijä tulee yhteen visaan, hän tulee Tietoniekkaan. Ennen peliä kaikki osiot,
// tuloksen alla Ajankohtaista nyt ja Lisää pelattavaa (muut: TuloksenNostot.tsx, Heikki 1.1.2027); osiot koko leveydellä, järjestys visa3.css:ssä. Päivän tieto haetaan selaimessa kerran
// (/api/visasivu/paiva) taustalla heti, kun kysymys on näkyvissä (Heikki 27.12.2026,
// lib/visa3/ennakkohaku.ts), ei vasta vierittäessä; pelatut ja tulokset luetaan selaimen muistista.
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { katko } from "@/lib/kokoelmat/data";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { paivanVisaAvain, type PaivanVisaTulos } from "@/lib/paivanVisa";
import { PELATTU_TAPAHTUMA, luePelatut } from "@/lib/pelatutPelit";
import { pieniKuva } from "@/lib/pieniKuva";
import { lueTulokset } from "@/lib/visaTulokset";
import { NOSTOJA, SUOSITTELEE } from "@/lib/suositukset/suosittelee";
import type { Paiva3, Paivarivi3, Peli3, Samasta3, Sisar3, Visakortti3 } from "@/lib/visa3/tyypit";
import KelikameraNosto from "../etusivu5/KelikameraNosto";
import SaaniekkaKortti from "../etusivu5/SaaniekkaKortti";
import { KorttiKehote } from "../runko3/Pelattu";
import Promorivi from "../promo/Promorivi";
import { PAIVA_OSOITE, type Ennakkohaku } from "@/lib/visa3/ennakkohaku";
import { useKapea, useLahella } from "./nakyviin";

export type Paikka3 = "alku" | "tulos";
/** Seurannan lähde: "visasivu3:samasta-visa:alku" (≤ 60 merkkiä, lib/seuranta.ts). */
const entry = (mika: string, paikka: Paikka3) => `visasivu3:${mika}:${paikka}`;

/* ── Päivän tieto: yksi haku sivulatausta kohden ── */
let haku: Ennakkohaku | null = null;
export function haePaiva(): Promise<Paiva3 | null> {
  const { iso } = helsinginPaiva();
  if (haku?.iso !== iso && window.__v3paiva?.iso === iso) haku = window.__v3paiva;
  if (haku?.iso !== iso) haku = { iso, lupaus: fetch(`${PAIVA_OSOITE}${iso}`, { priority: "low" }).then((r) => (r.ok ? (r.json() as Promise<Paiva3>) : null)).catch(() => null) };
  return haku.lupaus;
}
/** undefined = ei vielä haettu, null = haku ei onnistunut. Haku lähtee heti, ja puhelimessa sisältö piirretään saman tien: kuvat ovat
 *  laiskoja. Tietokoneella kortit ja niiden kuvat piirretään, kun osio on tulossa näkyviin, jottei sivun paino kasva. */
export function usePaiva() {
  const [ref, lahella] = useLahella<HTMLElement>();
  const kapea = useKapea();
  const [paiva, setPaiva] = useState<Paiva3 | null | undefined>(undefined);
  useEffect(() => {
    let elossa = true;
    void haePaiva().then((p) => { if (elossa) setPaiva(p); });
    return () => { elossa = false; };
  }, []);
  return { ref, kapea, paiva: kapea || lahella ? paiva : undefined };
}

const Visakortti = ({ v }: { v: Visakortti3 }) => (
  <a className="kr3-visa" href={v.href}>
    <span className="kr3-kuva">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.kuva && <img src={pieniKuva(v.kuva)} alt="" loading="lazy" decoding="async" style={v.kuvaPos ? { objectPosition: v.kuvaPos } : undefined} />}
    </span>
    <h3 className="kr3-visa-nimi">{katko(v.nimi)}</h3>
    <KorttiKehote id={v.id} />
  </a>
);

/* ── Pelaa myös nämä: moottorin lista (lib/visa3/samasta.ts) ── */
const VISOJA = 6;
export function Samasta({ d }: { d: Samasta3 }) {
  const [pelatut, setPelatut] = useState<Set<string>>(new Set());
  useEffect(() => {
    const lue = () => setPelatut(luePelatut());
    lue();
    window.addEventListener(PELATTU_TAPAHTUMA, lue);
    window.addEventListener("pageshow", lue);
    return () => { window.removeEventListener(PELATTU_TAPAHTUMA, lue); window.removeEventListener("pageshow", lue); };
  }, []);
  const visat = d.visat.filter((v) => !pelatut.has(v.id)).slice(0, VISOJA);
  if (!visat.length && !d.pelit.length) return null;
  const visaosa = visat.length > 0 && (
    <div className="kr3-visat" data-auki="" data-maara={visat.length} data-tn-entry={entry("samasta-visa", "alku")}>{visat.map((v) => <Visakortti key={v.id} v={v} />)}</div>
  );
  const peliosa = d.pelit.length > 0 && <Promorivi promot={d.pelit.map((p) => p.promo)} entry={() => entry("samasta-peli", "alku")} />;
  return (
    <section className="v3-osio v3-samasta" aria-labelledby="v3-samasta-h">
      <div className="kr3-otsake"><h2 id="v3-samasta-h" className="kr3-h2">Pelaa myös nämä</h2></div>
      <div className="v3-samasta-sis">{visaosa}{peliosa}</div>
      <a className="kr3-kaikki" href={d.linkki.href} data-tn-entry={entry("kokoelma", "alku")}>{d.linkki.teksti} <span aria-hidden="true">→</span></a>
    </section>
  );
}

/* ── Sisaraiheen visat, vain tietokoneella (puhelinnäkymä on hyväksytty ilman tätä) ── */
export function Sisar({ d }: { d: Sisar3 }) {
  return (
    <section className="v3-osio v3-sisar" aria-labelledby="v3-sisar-h">
      <div className="kr3-otsake"><h2 id="v3-sisar-h" className="kr3-h2">{d.otsikko}</h2></div>
      <div className="kr3-visat" data-auki="" data-maara={d.visat.length} data-tn-entry={entry("sisar-visa", "alku")}>{d.visat.map((v) => <Visakortti key={v.id} v={v} />)}</div>
    </section>
  );
}

/* ── Ajankohtaista nyt: päivän visa, synttärit, tapahtumat ja päivän pelit ── */
type Rivi = Paivarivi3 & { quizId?: string; avain: string; tulos: string | null; laji?: Peli3 };
const TAPAHTUMIA = 2;
/** Tietokoneella rivejä on kolme, ja Sääniekka ja Kelikamera ovat etusivun Päivän pelit -kortteja. */
const KUVARIVEJA = 3;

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

export function Ajankohtaista({ visaId, polku, paikka, pois = [], poisVisat = [], riveja }: { visaId: string; /** Rivien määrä palvelimelta: varaa korkeuden ennen hakua. */ riveja: number; /** Visan osoite: sivun oma visa ei ole rivinä. */ polku: string | null; paikka: Paikka3; /** Pelit, jotka ovat jo Pelaa myös nämä -osiossa. */ pois?: Peli3[]; /** Visat (id tai osoite), jotka näkyvät sivulla jo muualla. */ poisVisat?: string[] }) {
  const { ref, kapea, paiva } = usePaiva();
  const [n, setN] = useState(0);
  useEffect(() => {
    const uusi = () => setN((x) => x + 1);
    window.addEventListener("pageshow", uusi);
    return () => window.removeEventListener("pageshow", uusi);
  }, []);
  const poissa = pois.join(), visatPois = poisVisat.join();
  const rivit = useMemo(
    () => (paiva ? paivanRivit(paiva, visaId, polku).filter((r) => (!r.laji || !poissa.split(",").includes(r.laji)) && !visatPois.split(",").some((v) => v === r.quizId || v === r.href)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- n: tulokset luetaan uudelleen, kun kävijä palaa sivulle
    [paiva, visaId, polku, poissa, visatPois, n],
  );
  if (paiva === null || (paiva && !rivit.length)) return null;
  const nakyy = (laji: Peli3) => rivit.some((r) => r.laji === laji);
  const saa = !kapea && nakyy("saaniekka") ? paiva?.saa : null, keli = !kapea && nakyy("kelikamera") ? paiva?.kelikamera : null;
  const kuvarivit = Math.min(KUVARIVEJA, rivit.filter((r) => !r.laji).length);
  return (
    <section ref={ref} className="v3-osio v3-tanaan" style={{ "--riveja": riveja } as CSSProperties} data-kortteja={Number(Boolean(saa)) + Number(Boolean(keli))} aria-labelledby="v3-tanaan-h" aria-busy={!paiva || undefined}>
      <div className="v3-tanaan-paa"><h2 id="v3-tanaan-h">Ajankohtaista nyt</h2><span>{paiva?.pvm}</span></div>
      <div className="v3-tanaan-sis">
        <div className="v3-tanaan-rivit" data-maara={kuvarivit}>
          {rivit.map((r, i) => (
            <a key={r.href} className="v3-rivi" href={r.href} data-vain-puhelin={r.laji || i >= KUVARIVEJA ? "" : undefined} data-tn-entry={entry(`ajankohtaista-${r.avain}`, paikka)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.kuva && <span className="v3-rivi-kuva"><img src={pieniKuva(r.kuva)} alt="" loading="lazy" decoding="async" style={r.kuvaPos ? { objectPosition: r.kuvaPos } : undefined} /></span>}
              <span className="v3-rivi-teksti"><span className="v3-rivi-k">{r.nimi}</span><span className="v3-rivi-t">{katko(r.teksti)}</span></span>
              {r.tulos ? <span className="kr3-go kr3-pelattu"><span aria-hidden="true">✓ </span><span className="kr3-sr">Pelattu, </span>{r.tulos}</span> : <span className="kr3-go">Pelaa →</span>}
            </a>
          ))}
        </div>
        {saa && <SaaniekkaKortti {...saa.kortti} entry={entry("ajankohtaista-saaniekka", paikka)} muoto="tiivis" />}
        {keli && <KelikameraNosto {...keli.kortti} entry={entry("ajankohtaista-kelikamera", paikka)} muoto="tiivis" />}
      </div>
    </section>
  );
}

/* ── Tietoniekka suosittelee: toimituksen lista (lib/suositukset/suosittelee.ts) pelipromoina. Ennen päivän hakua
   palvelimen HTML:ssä on pelien nimet ja osoitteet linkkeinä (hakukoneet, Heikki 27.12.2026): ei kuvia eikä hakuja. Linkit jäävät,
   jos haku ei onnistu; hakukoneelta /api/ on kielletty. ── */
export function Suosittelee({ pois }: { /** Pelit, jotka ovat jo Pelaa myös nämä -osiossa. */ pois: Peli3[] }) {
  const { ref, paiva } = usePaiva();
  const nostot = (paiva?.suosittelee ?? []).filter((s) => !(pois as string[]).includes(s.kohde)).slice(0, NOSTOJA);
  if (paiva && !nostot.length) return null;
  const linkit = paiva ? [] : SUOSITTELEE.filter((s) => !s.voimassa && !(pois as string[]).includes(s.kohde)).slice(0, NOSTOJA);
  return (
    <section ref={ref} className="v3-osio v3-kokeile" aria-labelledby="v3-kokeile-h" aria-busy={paiva === undefined || undefined}>
      <div className="kr3-otsake"><h2 id="v3-kokeile-h" className="kr3-h2">Tietoniekka suosittelee</h2></div>
      <div className="v3-kokeile-kortit">
        {linkit.length > 0 && (
          <div className="v3-kokeile-linkit">
            {linkit.map((s) => <a key={s.kohde} className="kr3-kaikki" href={s.href} data-tn-entry={entry(`suosittelee-${s.kohde}`, "alku")}>{`${s.nimi} →`}</a>)}
          </div>
        )}
        {paiva && <Promorivi promot={nostot.map((s) => s.promo)} entry={(avain) => entry(`suosittelee-${avain}`, "alku")} />}
      </div>
    </section>
  );
}

/* ── Lisää pelattavaa: etusivun aihetiilet pienenä ── */
export function Aiheet({ paikka, oma }: { paikka: Paikka3; /** Visan oman kokoelman sivu jää pois. */ oma: string }) {
  const aiheet = KOKOELMA_KORTIT.filter((k) => k.avoin !== false && k.href !== oma).slice(0, 6);
  return (
    <section className="v3-osio v3-lisaa" aria-labelledby="v3-aiheet-h" data-tn-entry={entry("aihe", paikka)}>
      <div className="kr3-otsake"><h2 id="v3-aiheet-h" className="kr3-h2">Lisää pelattavaa</h2></div>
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
