// AIKAMATKAN BANNERIEN VUOSIRULLA (CD "Aikamatka – mainosbannerit", Heikki 7.12.2026): neljä laattaa, kultaiset numerot,
// ▲/▼ laattojen ylä- ja alapuolella, naapurinumerot häivytetään laatan väriin. Pelkkää esitystä (aria-hidden), ei hookeja:
// etusivun banneri (asiakas) animoi sitä, alaosan nosto (palvelin) näyttää sen paikallaan. Tyylit aikamatka-banneri.css.
import type { CSSProperties } from "react";

/** Numeron nauha: lähtönumero ja sen yläpuolinen naapuri, sitten alaspäin kohteeseen ja sen alapuolinen naapuri. */
export function nauha(s: number, e: number): number[] {
  const seq = [(s + 1) % 10, s];
  let d = s;
  while (d !== e) {
    d = (d + 9) % 10;
    seq.push(d);
  }
  seq.push((e + 9) % 10);
  return seq;
}

const Nuoli = ({ ylos }: { ylos: boolean }) => (
  <svg className="am-bnr-nuoli" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ylos ? "M6 15 L12 9 L18 15" : "M6 9 L12 15 L18 9"} />
  </svg>
);

/** alku = vuosi, josta rulla lähtee; loppu = kohdevuosi (null = rulla pysyy alussa); liike = animoidaanko. */
export default function VuosiRulla({ alku, loppu = null, kierros = 0, liike = false }: {
  alku: number;
  loppu?: number | null;
  kierros?: number;
  liike?: boolean;
}) {
  const a = String(alku).padStart(4, "0");
  const l = String(loppu ?? alku).padStart(4, "0");
  return (
    <span className="am-bnr-rulla" aria-hidden="true">
      {[0, 1, 2, 3].map((p) => {
        const seq = nauha(Number(a[p]), Number(l[p]));
        const tyyli = { "--fi": 1, "--ti": seq.length - 2, animationDelay: `${300 + p * 140}ms` } as CSSProperties;
        return (
          <span key={p} className="am-bnr-sarake">
            <Nuoli ylos />
            <span className="am-bnr-laatta">
              <span key={`${kierros}-${p}`} className="am-bnr-nauha" data-liike={liike ? "" : undefined} style={tyyli}>
                {seq.map((n, i) => (
                  <span key={i} className="am-bnr-n">{n}</span>
                ))}
              </span>
            </span>
            <Nuoli ylos={false} />
          </span>
        );
      })}
    </span>
  );
}
