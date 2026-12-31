// KAHVISUDOKUN KUVITUS: korttilauta kuppeineen ja nimitunnus, jossa viimeinen u on kahvikuppi (Claude Design 30.12.2026).
// Kaikki koristetta (aria-hidden); nimitunnus luetaan "Kahvisudoku". Tyylit kuvio.css.
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { KUPPI_U, KUVIO, VALMIS_KUVIO } from "@/lib/alypelit/kahvisudoku/kuvio";
import "./kuvio.css";

export function Sudokukuvio({ valmis = false }: { /** Ratkaistu lauta ja juotu kuppi. */ valmis?: boolean }) {
  return (
    <span className="ss-poyta" aria-hidden="true">
      <span className="ss-sudoku">{(valmis ? VALMIS_KUVIO : KUVIO).map(({ d, o, v, s }, i) => <i key={i} data-o={o && ""} data-v={v && ""} data-s={s && ""}>{d}</i>)}</span>
      <svg className="ss-rengas" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="#7a4a2a" strokeWidth="4" strokeDasharray="120 9 30 5" opacity=".38" /></svg>
      <Kuppi className="ss-kuppi" tyhja={valmis} />
      <i className="ss-kyna" />
    </span>
  );
}

export function Kuppi({ className, tyhja, koko }: { className?: string; tyhja?: boolean; koko?: number }) {
  return (
    <svg className={className} viewBox="0 0 64 64" width={koko} height={koko}>
      <rect x="46" y="26" width="17" height="12" rx="6" fill="#f6ecd9" stroke="#b79c78" strokeWidth="1.5" />
      <circle cx="30" cy="32" r="29" fill="#efe0c4" stroke="#b79c78" strokeWidth="1.5" />
      <circle cx="30" cy="32" r="21" fill="#fffaf0" stroke="#cdb692" strokeWidth="1.5" />
      <circle cx="30" cy="32" r="17" fill={tyhja ? "#f1e4cb" : "#3a2114"} />
      {tyhja && <circle cx="30" cy="32" r="12" fill="none" stroke="#8a5a3a" strokeWidth="2" strokeDasharray="30 6" opacity=".7" />}
      {tyhja ? <circle cx="33" cy="35" r="4" fill="#8a5a3a" opacity=".55" /> : <path d="M19 27a12 12 0 0 1 9-7" fill="none" stroke="#c79f74" strokeWidth="2.5" strokeLinecap="round" />}
    </svg>
  );
}

/** Pienessä kortissa tavallinen teksti, leveässä (≥ 700 px) nimitunnus 40 px. */
export function Sudokunimi() {
  return (
    <span className="ks-nimi">
      <span className="ks-t">{KAHVISUDOKU.nimi}</span>
      <span className="ks-logo" role="img" aria-label={KAHVISUDOKU.nimi}><span aria-hidden="true">{KAHVISUDOKU.nimi.slice(0, -1)}<KuppiU className="ks-u" /></span></span>
    </span>
  );
}
export function KuppiU({ className, leveys, korkeus, vari = "currentColor" }: { className?: string; leveys?: number; korkeus?: number; vari?: string }) {
  return (
    <svg className={className} viewBox="0 0 58 68" width={leveys} height={korkeus}>
      <path d={KUPPI_U.hoyry} fill="none" stroke={vari} strokeWidth="3.6" strokeLinecap="round" opacity=".75" />
      <path d={KUPPI_U.kahvi} fill="#c79f74" />
      <path d={KUPPI_U.kuppi} fill="none" stroke={vari} strokeWidth="16" />
      <path d={KUPPI_U.korva} fill="none" stroke={vari} strokeWidth="6.5" />
    </svg>
  );
}
