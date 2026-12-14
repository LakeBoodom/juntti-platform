"use client";
// SÄÄNIEKKA — kartta nimilappuineen. Esityskomponentti ilman pelin sääntöjä: mitkä asemat, mitä lapuissa lukee ja mikä on
// kunkin lapun tila tulevat kutsujalta, jotta tuleva sääkokoelma voi käyttää samaa karttaa (README).
// Kehys 420 × 410 (demo). Karttakuva on staattinen SVG (Natural Earth, public/20/saaniekka/kartta.svg), pisteet ja johtoviivat
// SVG:ssä sen päällä ja laput oikeita nappeja prosenttisijainneilla. Laput sijoitetaan uudelleen, kun kartan leveys muuttuu.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { KEHYS, rajaus, type Asema } from "@/lib/saaniekka/saa";
import { sijoitaLaput } from "@/lib/saaniekka/nimilaput";

export type LapunTila = "valittavissa" | "ehdokas" | "himmea" | "oikea" | "oma" | "muu";
export type Lapputieto = { tila: LapunTila; /** Toinen rivi: kunta tai lukema. */ rivi2: string; label: string; ponnahda?: boolean };

/** Lapun koko pikseleinä kartan leveyden mukaan (CD §5; 320 px:n puhelimella kapeampi, jotta kuusi mahtuu). */
const lapunLeveys = (w: number) => (w >= 440 ? 120 : w >= 340 ? 106 : 98);
const KORKEUS = 54;

type KarttaAsema = Pick<Asema, "id" | "n" | "x" | "y">;

/** Ilman `valitse`-funktiota kartta on kuva (Eilen Suomessa): laput eivät ole nappeja ja tieto on sivulla tekstinä. */
export default function SaaKartta<A extends KarttaAsema>({ asemat, tieto, valitse, lukittu }: {
  asemat: A[]; tieto: (a: A) => Lapputieto; valitse?: (a: A) => void; lukittu: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [leveys, setLeveys] = useState(358);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mittaa = () => setLeveys(Math.round(el.clientWidth) || 358);
    mittaa();
    const o = new ResizeObserver(mittaa);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const { z, cx, cy, pisteet } = useMemo(() => rajaus(asemat), [asemat]);
  const w = lapunLeveys(leveys);
  const laput = useMemo(() => sijoitaLaput(pisteet, leveys, w, KORKEUS), [pisteet, leveys, w]);
  const px = leveys / KEHYS.w;
  return (
    <div className="sn-kartta" ref={ref} aria-hidden={valitse ? undefined : true}>
      <svg viewBox={`0 0 ${KEHYS.w} ${KEHYS.h}`} aria-hidden="true">
        <g transform={`translate(${210 - z * cx} ${205 - z * cy}) scale(${z})`}>
          <image href="/20/saaniekka/kartta.svg" x="-165" y="-25" width="710" height="630" />
        </g>
        {laput.map((l, i) => <line key={asemat[i].id} x1={pisteet[i].X} y1={pisteet[i].Y} x2={l.ax} y2={l.ay} />)}
        {asemat.map((a, i) => {
          const t = tieto(a).tila;
          return <circle key={a.id} data-tila={t} cx={pisteet[i].X} cy={pisteet[i].Y} r={(t === "oikea" || t === "oma" ? 8 : 6.5) / Math.max(px, 0.8)} />;
        })}
      </svg>
      {asemat.map((a, i) => {
        const l = laput[i], t = tieto(a), lw = (l.width / 100) * leveys;
        const Lappu = valitse ? "button" : "span";
        return (
          <Lappu
            key={a.id} className="sn-lappu" data-tila={t.tila} data-ponnahda={t.ponnahda || undefined}
            {...(valitse ? { type: "button" as const, disabled: lukittu, "aria-label": t.label, onClick: () => valitse(a) } : {})}
            style={{
              left: `${l.left}%`, top: `${l.top}%`, width: `${l.width}%`, height: `${l.height}%`,
              /* KORTTISÄÄNTÖ: nimi ≤ 0,56 em/merkki (Barlow 700), toinen rivi ≤ 0,52 em/merkki (500). Pohja 12 px:
                 pisin nimi Strömmingsbådan on 6,6 em = 79 px, kapein lappu 98 px (mitattu WebKitillä kaikki 191 asemaa). */
              "--n": `${Math.max(12, Math.min(leveys >= 440 ? 16 : 15, (lw - 10) / (a.n.length * 0.56))).toFixed(1)}px`,
              "--t": `${Math.max(12, Math.min(lukittu ? 15 : 12.5, (lw - 8) / (t.rivi2.length * 0.52))).toFixed(1)}px`, "--i": i,
            } as CSSProperties}
          >
            <span className="sn-lappu-n">{a.n}</span>
            <span className="sn-lappu-t" key={t.rivi2}>{t.rivi2}</span>
          </Lappu>
        );
      })}
    </div>
  );
}
