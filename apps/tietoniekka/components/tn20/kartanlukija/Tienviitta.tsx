// Tienviitta maisemassa (prototyyppi Kartanlukija 1.2): ajomatkat Mikon luota. Kyltti on kuvitusta, ei oikea liikennemerkki.
import type { Viitta } from "@/lib/kartanlukija/kartanlukija";

const Metsa = ({ t }: { t: string }) => (
  <g transform={t}>
    {[[0, 0], [17, 6], [32, -7], [48, 0], [66, 6], [80, 0]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0 0L-8 22H-5L-12 37H-8L-16 51H16L8 37H12L5 22H8Z" />)}
  </g>
);

export default function Tienviitta({ viitat, ostettuja }: { viitat: Viitta[]; /** Ostetut rivit erottuvat keltaisina. */ ostettuja: boolean }) {
  return (
    <figure className="ka-viitta">
      <svg className="ka-maisema" viewBox="0 0 420 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 78Q70 83 145 94T350 80L420 74V150H0Z" fill="#769e7a" />
        <path d="M0 110H420V150H0Z" fill="#a9bf62" />
        <g fill="#41765e"><Metsa t="translate(75 66)" /><Metsa t="translate(265 66)" /></g>
        <g fill="#215547"><Metsa t="translate(0 40) scale(1.7)" /><Metsa t="translate(300 30) scale(1.9)" /></g>
        <path fill="#515968" d="M197 110H223L332 150H88Z" />
        <path fill="#fff3d4" d="M196 111L108 150H115ZM224 111L312 150H305ZM209 122H211L212 130H208ZM208 137H212L214 150H206Z" />
      </svg>
      <figcaption className="pk-sr">Ajomatkat Mikon luota</figcaption>
      <ul className="ka-kyltti">
        {viitat.map(([n, km], i) => <li key={n} data-ostettu={(ostettuja && i > 0) || undefined}><span>{n}</span><span>{km}<small> km</small></span></li>)}
      </ul>
    </figure>
  );
}
