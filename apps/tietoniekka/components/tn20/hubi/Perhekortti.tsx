// PERHEKORTTI (Claude Design 29.12.2026, kuvakkeet ja värit 1.1.2027): vie peliperheen hubiin. Teksti, väri ja osoite lib/peliperheet.ts:stä.
import type { Peliperhe } from "@/lib/peliperheet";
import Hubikuvake, { perheenVarit } from "./Hubikuvake";
import "./hubi.css";

export default function Perhekortti({ perhe: p }: { perhe: Peliperhe }) {
  return (
    <div className="hb-perhe-paikka">
      <a className="hb-perhe" href={p.href}>
        <span className="hb-perhe-kuva" style={perheenVarit(p)}><Hubikuvake perhe={p.avain} /></span>
        <span className="hb-perhe-teksti"><span className="hb-perhe-nimi">{p.nimi}</span><span className="hb-perhe-rivi">{p.rivi}</span></span>
      </a>
    </div>
  );
}
