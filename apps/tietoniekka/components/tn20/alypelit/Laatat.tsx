// Viiden älypelin laatat hubin heroon (Claude Design 30.12.2026). Uusi peli = uusi laatta.
import { Fragment, type ReactNode } from "react";
import type { AlyPeli } from "@/lib/alypelit/tyypit";

const tuolit = [12, 23.6, 35.2, 46.8, 58.4];
const ruudut = [11, 26, 41].flatMap((y) => [13, 32, 51].map((x) => [x, y] as const));

const LAATAT: Partial<Record<AlyPeli, ReactNode>> = {
  sanaetsiva: <svg viewBox="0 0 80 64" style={{ background: "#8f2d9c" }}><rect x="8" y="26" width="11" height="11" rx="2.5" fill="#6fdc9f" /><rect x="21.9" y="26.8" width="9.4" height="9.4" rx="2" fill="#4a1a52" stroke="#ffcf5c" strokeWidth="1.6" /><rect x="34.2" y="26" width="11" height="11" rx="2.5" fill="#6fdc9f" /><rect x="47.3" y="26" width="11" height="11" rx="2.5" fill="#63206d" /><rect x="60.4" y="26" width="11" height="11" rx="2.5" fill="#63206d" /></svg>,
  kahvisudoku: <svg viewBox="0 0 80 64" style={{ background: "#c79f74" }}><rect x="14" y="12" width="40" height="40" rx="2" fill="#f6ecd9" /><rect x="27.8" y="25.8" width="12.4" height="12.4" fill="#ffcf5c" /><path d="M27.3 12v40M40.7 12v40M14 25.3h40M14 38.7h40" stroke="#2e1a10" strokeWidth="1" /><circle cx="60" cy="16" r="12" fill="#efe0c4" stroke="#b79c78" /><circle cx="60" cy="16" r="7.5" fill="#3a2114" /></svg>,
  kerrostalokyttaaja: <svg viewBox="0 0 80 64" style={{ background: "#ffb27a" }}><rect x="18" y="10" width="44" height="44" rx="4" fill="#80685B" /><path d="M18 10h14.7v14.7H18zM47.3 10H62v14.7H47.3zM32.7 24.7h14.7v14.7H32.7z" fill="#8A7163" /><rect x="20" y="41" width="11" height="11" rx="2" fill="#8F9F45" /><rect x="35" y="13" width="9" height="10" rx="1" fill="#EADCC2" /><rect x="34.5" y="12" width="10" height="3" rx="1" fill="#5A3322" /><rect x="50" y="42" width="9" height="10" rx="1" fill="#EADCC2" /><rect x="49.5" y="41" width="10" height="3" rx="1" fill="#5A3322" /></svg>,
  sanasokkelo: <svg viewBox="0 0 80 64" style={{ background: "#1d5c4a" }}>{ruudut.map(([x, y], i) => <rect key={i} x={x} y={y} width="16" height="11" rx="3" fill={i === 0 ? "#e8a320" : i === 1 ? "#f4efe1" : i === 8 ? "none" : "#2f7a64"} stroke={i === 8 ? "#f4efe1" : undefined} strokeWidth={i === 8 ? 2 : undefined} />)}</svg>,
  leffailta: <svg viewBox="0 0 80 64" style={{ background: "#8f2740" }}>{tuolit.map((x) => <g key={x}><rect x={x} y="20" width="9.5" height="17" rx="3" fill="#f4efe1" /><rect x={x} y="40" width="9.5" height="4" rx="1.5" fill="#5c1527" /></g>)}</svg>,
};

export default function Laatat({ pelit }: { pelit: AlyPeli[] }) {
  return <>{pelit.map((p) => <Fragment key={p}>{LAATAT[p]}</Fragment>)}</>;
}
