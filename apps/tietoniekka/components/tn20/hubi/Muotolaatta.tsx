// TIETOPELIEN LAATAT (Claude Design 30.12.2026, heron laattarivi): pelimuodon tunnuskuva puhelimen vaakakortissa.
import type { ReactNode } from "react";
import type { MuotoAvain } from "@/lib/tietopelit/muodot";

const LAATAT: Record<MuotoAvain, { tausta: string; kuva: ReactNode }> = {
  kumpi: { tausta: "#45c8f0", kuva: <><rect x="12" y="16" width="22" height="32" rx="5" fill="#f4efe1" /><rect x="46" y="16" width="22" height="32" rx="5" fill="#f4efe1" /><circle cx="40" cy="32" r="7" fill="#0b1f2a" /></> },
  yhdista: { tausta: "#b8a6ff", kuva: <><rect x="12" y="14" width="28" height="14" rx="3" fill="#f4efe1" /><rect x="40" y="14" width="28" height="14" rx="3" fill="#1d1147" /><rect x="12" y="36" width="25" height="14" rx="3" fill="#f4efe1" /><rect x="43" y="36" width="25" height="14" rx="3" fill="#1d1147" /></> },
  jarjesta: { tausta: "#a78bfa", kuva: <><rect x="22" y="12" width="36" height="15" rx="4" fill="#fff8e6" /><rect x="10" y="36" width="60" height="17" rx="8.5" fill="#1b1237" />{[22, 40, 58].map((x) => <circle key={x} cx={x} cy="44.5" r="4.5" fill="none" stroke="#e8a320" strokeWidth="1.6" strokeDasharray="3 2.5" />)}</> },
  tupla: { tausta: "#f2c230", kuva: <><rect x="13" y="14" width="23" height="36" rx="2" fill="#fff8e6" /><rect x="44" y="14" width="23" height="36" rx="5" fill="#131109" /></> },
  "kaksi-totta": { tausta: "#ff7a59", kuva: <>{[11, 26.5, 42].map((y) => <g key={y}><rect x="13" y={y} width="54" height="11" rx="5.5" fill="#fff6ec" /><circle cx="19" cy={y + 5.5} r="3" fill="#2a0e06" /></g>)}</> },
};

/** Koristekuva: pelin nimi on aina tekstinä vieressä. */
export default function Muotolaatta({ muoto }: { muoto: MuotoAvain }) {
  const { tausta, kuva } = LAATAT[muoto];
  return <svg viewBox="0 0 80 64" aria-hidden="true" style={{ background: tausta }}>{kuva}</svg>;
}
