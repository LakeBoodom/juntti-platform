// MIKÄ MAA? -KUVA: tutka ja kysymysmerkki. Päivän maan siluetti on pelissä vihje 4, joten sitä ei näytetä. Hubin kortti ja hubibanneri.
import { useId } from "react";

export default function Tutka() {
  const g = useId();
  return (
    <svg className="kp-tutka" viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><radialGradient id={g} cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#1b4a66" /><stop offset="1" stopColor="#0b2639" /></radialGradient></defs>
      <rect width="480" height="200" fill={`url(#${g})`} />
      <g fill="none" stroke="#5f8ea6" strokeOpacity=".35">
        {[34, 68, 102, 136, 170].map((r) => <circle key={r} cx="240" cy="100" r={r} />)}
        <path d="M240 -40V240M60 100H420" strokeOpacity=".25" />
      </g>
      <text x="240" y="100" textAnchor="middle" dominantBaseline="central" fill="#fbf1dc" fontFamily="Barlow Condensed, Barlow, sans-serif" fontWeight="800" fontSize="96">?</text>
    </svg>
  );
}
