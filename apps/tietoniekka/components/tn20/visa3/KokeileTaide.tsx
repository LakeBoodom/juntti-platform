// KOKEILE JOTAIN MUUTA: tietopelien kuvat (CD-malli tietoniekka-kokeile-kortti.html). HTML:nä, koska
// vihje, kysymys ja nimet tulevat datasta ja niiden pitää rivittyä.
import type { CSSProperties } from "react";
import { katko, tavuta } from "@/lib/kokoelmat/data";
import type { Tietopeli3, Vaihtoehto3 } from "@/lib/visa3/tyypit";

type Peli<L extends Tietopeli3["laji"]> = Extract<Tietopeli3, { laji: L }>;
const pisin = (t: string) => Math.max(...t.split(/[\s-]+/).map((s) => s.length), 5);

/** Neljän rinnakkaisen laatan sarakkeeseen ei mahdu yli 11 merkin sana ("Lappeenrannan") 320 px:n näytöllä 12 px:n
 *  tekstinä, joten sana saa tavuviivan paikat jo ennen yhteistä TAVUTUSRAJAa. */
const kapea = (t: string) => katko(t).replace(/(?<![\p{L}\u00AD])\p{L}{12,}(?![\p{L}\u00AD])/gu, (s) => tavuta(s));

/** Lyhyen vihjeen viereen mahtuvat viiden avaamattoman vihjeen lukot (malli); pitkä vihje saa koko rivin ja rivittyy. */
const LYHYT = 17;

function MikaMaa({ p }: { p: Peli<"mika-maa"> }) {
  return (
    <span className="v3-mm" aria-hidden="true">
      <svg viewBox={p.laatikko.join(" ")}><path d={p.siluetti} fill="#F4EFE1" fillRule="evenodd" /></svg>
      <span className="v3-mm-rivi">
        <span><b>1</b>{p.vihje}</span>
        {p.vihje.length <= LYHYT && [2, 3, 4, 5, 6].map((n) => (
          <i key={n}><svg viewBox="0 0 12 14" width={12} height={14} fill="none" stroke="#B5AD98" strokeWidth={1.6}><rect x={1} y={6} width={10} height={7.5} rx={1.5} /><path d="M3.2 6V4a2.8 2.8 0 0 1 5.6 0v2" /></svg></i>
        ))}
      </span>
    </span>
  );
}

function Paita({ varit: [a, b], id }: { varit: [string, string]; id: string }) {
  const muoto = "M18 5 L7 11 L1 24 L11 30 L15 24 V55 H45 V24 L49 30 L59 24 L53 11 L42 5 Q30 14 18 5Z";
  return (
    <svg className="v3-paita" viewBox="0 0 60 60" aria-hidden="true">
      <clipPath id={id}><path d={muoto} /></clipPath>
      <path d={muoto} fill={a} /><rect y={27} width={60} height={9} fill={b} clipPath={`url(#${id})`} />
      <path d={muoto} fill="none" stroke="#F4EFE1" strokeWidth={1.2} strokeLinejoin="round" />
    </svg>
  );
}

function Laatta({ v, id }: { v: Vaihtoehto3; id: string }) {
  return (
    <span className="v3-laatta" data-kuva={v.kuva || v.varit ? "" : undefined} style={{ "--lw": pisin(v.nimi) } as CSSProperties}>
      {v.varit ? <Paita varit={v.varit} id={id} />
        // eslint-disable-next-line @next/next/no-img-element
        : v.kuva ? <img src={v.kuva} alt="" loading="lazy" decoding="async" /> : null}
      <span>{katko(v.nimi)}</span>
    </span>
  );
}

export default function KokeileTaide({ p }: { p: Tietopeli3 }) {
  if (p.laji === "mika-maa") return <MikaMaa p={p} />;
  if (p.laji === "kumpi") return (
    <span className="v3-kumpi" aria-hidden="true">
      <span className="v3-kumpi-k">{p.kysymys}</span>
      <span className="v3-kumpi-pari">
        <Laatta v={p.vaihtoehdot[0]} id="v3-paita-a" /><i>VAI</i><Laatta v={p.vaihtoehdot[1]} id="v3-paita-b" />
      </span>
    </span>
  );
  return (
    <span className="v3-jarj" aria-hidden="true" style={{ "--lw": Math.max(...p.kortit.map(pisin)) } as CSSProperties}>
      {[1, 2, 3, 4].map((n) => <b key={n}>{n}</b>)}
      {p.kortit.map((k) => <span key={k}>{kapea(k)}</span>)}
    </span>
  );
}
