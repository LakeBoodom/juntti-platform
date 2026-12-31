// PERHEKORTTI (Claude Design 29.12.2026): vie peliperheen hubiin. Teksti ja osoite lib/peliperheet.ts:stä, kuva alla.
import type { ReactNode } from "react";
import type { PerheAvain, Peliperhe } from "@/lib/peliperheet";
import "./hubi.css";

const KUVAT: Record<PerheAvain, ReactNode> = {
  tietopelit: <><rect x="86" y="26" width="44" height="68" rx="8" fill="#f4efe1" /><rect x="150" y="26" width="44" height="68" rx="8" fill="#f4efe1" /><circle cx="140" cy="60" r="13" fill="#e8a320" /></>,
  alypelit: <><rect x="95" y="15" width="27" height="27" rx="5" fill="#f4efe1" /><rect x="126" y="15" width="27" height="27" rx="5" fill="none" stroke="#f4efe1" strokeWidth="2" /><rect x="157" y="15" width="27" height="27" rx="5" fill="#f4efe1" /><rect x="95" y="46" width="27" height="27" rx="5" fill="none" stroke="#f4efe1" strokeWidth="2" /><rect x="126" y="46" width="27" height="27" rx="5" fill="#e8a320" /><rect x="157" y="46" width="27" height="27" rx="5" fill="#f4efe1" /><rect x="95" y="77" width="27" height="27" rx="5" fill="#f4efe1" /><rect x="126" y="77" width="27" height="27" rx="5" fill="none" stroke="#f4efe1" strokeWidth="2" /><rect x="157" y="77" width="27" height="27" rx="5" fill="none" stroke="#f4efe1" strokeWidth="2" /></>,
  karttapelit: <><path d="M40 30l66-12 66 12 66-12v72l-66 12-66-12-66 12z" fill="none" stroke="#f4efe1" strokeWidth="3" strokeLinejoin="round" /><path d="M106 18v84M172 30v72" stroke="#f4efe1" strokeWidth="2" /><path d="M62 82c26-22 52 10 80-18" fill="none" stroke="#f4efe1" strokeWidth="3" strokeDasharray="6 6" /><path d="M172 74c-12-16-18-24-18-33a18 18 0 0 1 36 0c0 9-6 17-18 33z" fill="#e8a320" /><circle cx="172" cy="41" r="6.5" fill="#2a261a" /></>,
  "kuva-ja-aanivisat": <><rect x="54" y="24" width="96" height="72" rx="5" fill="#f4efe1" /><path d="M62 88l24-30 15 18 11-12 30 24z" fill="#131109" /><circle cx="126" cy="44" r="8" fill="#e8a320" /><rect x="172" y="51.0" width="6" height="18" rx="3" fill="#f4efe1" /><rect x="183" y="40.0" width="6" height="40" rx="3" fill="#f4efe1" /><rect x="194" y="47.0" width="6" height="26" rx="3" fill="#f4efe1" /><rect x="205" y="31.0" width="6" height="58" rx="3" fill="#f4efe1" /><rect x="216" y="43.0" width="6" height="34" rx="3" fill="#f4efe1" /><rect x="227" y="53.0" width="6" height="14" rx="3" fill="#f4efe1" /></>,
  porukalle: <><circle cx="140" cy="60" r="22" fill="#e8a320" /><circle cx="140" cy="20" r="11" fill="#f4efe1" /><circle cx="182" cy="44" r="11" fill="#f4efe1" /><circle cx="168" cy="94" r="11" fill="#f4efe1" /><circle cx="112" cy="94" r="11" fill="#f4efe1" /><circle cx="98" cy="44" r="11" fill="#f4efe1" /></>,
};

export default function Perhekortti({ perhe: p }: { perhe: Peliperhe }) {
  return (
    <div className="hb-perhe-paikka">
      <a className="hb-perhe" href={p.nyt ?? p.href}>
        <span className="hb-perhe-kuva"><svg viewBox="0 0 280 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{KUVAT[p.avain]}</svg></span>
        <span className="hb-perhe-teksti"><span className="hb-perhe-nimi">{p.nimi}</span><span className="hb-perhe-rivi">{p.rivi}</span></span>
      </a>
    </div>
  );
}
