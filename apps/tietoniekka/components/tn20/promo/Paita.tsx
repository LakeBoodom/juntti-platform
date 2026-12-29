// PELIPAITA — Kumpi?-pelin ja pelipromojen yhteinen kuva pelaajalle ja seuralle.
import { useId } from "react";

/** Pelipaita seuran tai maan väreissä, ei logoa. */
export default function Paita({ varit: [runko, raita] }: { varit: [string, string] }) {
  const id = useId();
  const muoto = "M18 5 L7 11 L1 24 L11 30 L15 24 V55 H45 V24 L49 30 L59 24 L53 11 L42 5 Q30 14 18 5Z";
  return (
    <svg viewBox="0 0 60 60">
      <clipPath id={id}><path d={muoto} /></clipPath>
      <path d={muoto} fill={runko} />
      <rect y="27" width="60" height="8" fill={raita} clipPath={`url(#${id})`} />
      <path d={muoto} fill="none" stroke="#131109" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
