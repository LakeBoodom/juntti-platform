// Pelimuodon kuvio (CD 14.12.2026): näyttää pelitavan. Sama piirros mobiilin 104 px:n pinnalla ja desktop-kortissa.
// Koriste (aria-hidden kutsujassa); tausta tulee kortin väripinnasta.
import type { PelimuotoTyyppi } from "./PelimuotoKortit";

const PAPERI = "#fff6e9", MUSTE = "#131109";
const teksti = { fontFamily: 'var(--tn-font-cond, "Barlow Condensed"), "Barlow Condensed", sans-serif', fontWeight: 800, textAnchor: "middle" } as const;

export default function PelimuotoKuvio({ tyyppi }: { tyyppi: PelimuotoTyyppi }) {
  return (
    <svg className="pmk-kuvio" viewBox="0 0 120 84" focusable="false">
      {tyyppi === "kaksi-totta" && (
        <>
          {/* Kolme väitettä, yksi leimattu taruksi */}
          <g transform="rotate(-9 30 44)"><rect x="8" y="17" width="42" height="56" rx="5" fill="#000" opacity=".18" /><rect x="8" y="14" width="42" height="56" rx="5" fill={PAPERI} /><path d="M13 43l5 6 11-13" fill="none" stroke="#2f7d4f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
          <rect x="38" y="13" width="42" height="56" rx="5" fill="#000" opacity=".18" /><rect x="38" y="10" width="42" height="56" rx="5" fill={PAPERI} /><path d="M46 37l6 7 13-15" fill="none" stroke="#2f7d4f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="rotate(9 90 44)"><rect x="69" y="17" width="45" height="56" rx="5" fill="#000" opacity=".18" /><rect x="69" y="14" width="45" height="56" rx="5" fill={PAPERI} />
            <g transform="rotate(-18 91 42)"><rect x="72" y="32" width="39" height="20" rx="3" fill={PAPERI} stroke="#c2281d" strokeWidth="2.5" /><text x="91.5" y="47.6" fontSize="16" fill="#c2281d" style={teksti}>TARUA</text></g></g>
        </>
      )}
      {tyyppi === "kumpi" && (
        <>
          {/* Kaksi vaihtoehtoa vastakkain */}
          <rect x="9" y="13" width="47" height="62" rx="6" fill="#000" opacity=".16" /><rect x="64" y="13" width="47" height="62" rx="6" fill="#000" opacity=".16" />
          <rect x="9" y="10" width="47" height="62" rx="6" fill={PAPERI} /><rect x="64" y="10" width="47" height="62" rx="6" fill={PAPERI} />
          <text x="26" y="54" fontSize="38" fill="#0b4a5e" style={teksti}>?</text><text x="94" y="54" fontSize="38" fill="#0b4a5e" style={teksti}>?</text>
          <circle cx="60" cy="41" r="15" fill={MUSTE} /><text x="60" y="46.8" fontSize="16" fill="#45c8f0" style={teksti}>VS</text>
        </>
      )}
      {tyyppi === "jarjesta" && (
        <>
          {/* Neljä riviä, yksi vielä väärällä paikalla */}
          {[[1, 6, 0], [3, 25, -4], [2, 46, 0], [4, 65, 0]].map(([nro, y, kulma]) => (
            <g key={nro} transform={kulma ? `translate(8 0) rotate(${kulma} 60 ${y + 7})` : undefined}>
              <rect x="10" y={y} width="98" height="15" rx="4" fill={PAPERI} />
              <text x="19" y={y + 12} fontSize="13.5" fill="#3b1d8a" style={teksti}>{nro}</text>
              <rect x="29" y={y + 5.5} width={kulma ? 66 : 71} height="4" rx="2" fill="#a78bfa" opacity=".55" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
