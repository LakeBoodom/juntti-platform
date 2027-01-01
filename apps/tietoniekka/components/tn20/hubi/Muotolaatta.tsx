// TIETOPELIEN LAATAT (Claude Design 30.12.2026, heron laattarivi): pelimuodon tunnuskuva puhelimen vaakakortissa.
import type { ReactNode } from "react";
import type { MuotoAvain } from "@/lib/tietopelit/muodot";

/** Laatat on myös Kuva- ja äänivisojen muodoilla. */
export type LaattaAvain = MuotoAvain | "kuvavisat" | "aanivisa";

const LAATAT: Record<LaattaAvain, { tausta: string; kuva: ReactNode; /** Valokuvan mitat: kuva täyttää laatan, yläreuna näkyy. */ valokuva?: string }> = {
  kumpi: { tausta: "#45c8f0", kuva: <><rect x="12" y="16" width="22" height="32" rx="5" fill="#f4efe1" /><rect x="46" y="16" width="22" height="32" rx="5" fill="#f4efe1" /><circle cx="40" cy="32" r="7" fill="#0b1f2a" /></> },
  yhdista: { tausta: "#b8a6ff", kuva: <><rect x="12" y="14" width="28" height="14" rx="3" fill="#f4efe1" /><rect x="40" y="14" width="28" height="14" rx="3" fill="#1d1147" /><rect x="12" y="36" width="25" height="14" rx="3" fill="#f4efe1" /><rect x="43" y="36" width="25" height="14" rx="3" fill="#1d1147" /></> },
  jarjesta: { tausta: "#a78bfa", kuva: <><rect x="22" y="12" width="36" height="15" rx="4" fill="#fff8e6" /><rect x="10" y="36" width="60" height="17" rx="8.5" fill="#1b1237" />{[22, 40, 58].map((x) => <circle key={x} cx={x} cy="44.5" r="4.5" fill="none" stroke="#e8a320" strokeWidth="1.6" strokeDasharray="3 2.5" />)}</> },
  tupla: { tausta: "#f2c230", kuva: <><rect x="13" y="14" width="23" height="36" rx="2" fill="#fff8e6" /><rect x="44" y="14" width="23" height="36" rx="5" fill="#131109" /></> },
  "kaksi-totta": { tausta: "#ff7a59", kuva: <>{[11, 26.5, 42].map((y) => <g key={y}><rect x="13" y={y} width="54" height="11" rx="5.5" fill="#fff6ec" /><circle cx="19" cy={y + 5.5} r="3" fill="#2a0e06" /></g>)}</> },
  kuvavisat: { tausta: "#4c9aff", kuva: <><rect x="14" y="12" width="52" height="40" rx="5" fill="#f4efe1" /><path d="M20 46l13-17 9 10 6-7 12 14z" fill="#0b1f3a" /><circle cx="54" cy="22" r="4.5" fill="#e8a320" /></> },
  /* Äänivisan oma kuva: käki pelin aloituskuvasta (Heikki 1.1.2027) */
  aanivisa: { tausta: "#131109", kuva: <image href="/20/aanivisat/hero/suomen_linnut-laatta.webp" width="240" height="294" />, valokuva: "0 0 240 294" },
};

/** Koristekuva: pelin nimi on aina tekstinä vieressä. */
export default function Muotolaatta({ muoto }: { muoto: LaattaAvain }) {
  const { tausta, kuva, valokuva } = LAATAT[muoto];
  return <svg viewBox={valokuva ?? "0 0 80 64"} preserveAspectRatio={valokuva && "xMidYMin slice"} aria-hidden="true" style={{ background: tausta }}>{kuva}</svg>;
}
