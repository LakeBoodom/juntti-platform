// Etusivu — Päivän pelit, Mikä maa? -paikka muodossa "rivi" (PeliRivi, Heikki 1.1.2027; korvasi 8.11.2026 bannerin). Kohdistin ja maa
// vasemmalla, päivän vihje 1 koukkuna, joten kortti vaihtuu päivittäin ilman kuvatuotantoa. Kuvan maa on pelin tunnus, ei päivän maa.
import { MAA } from "@/components/tn20/vihjepeli/MikaMaaTunnus";
import PeliRivi from "./PeliRivi";

const TERRA = { stroke: "#F08A5D", strokeWidth: 5, strokeLinecap: "round" as const };

export default function MikaMaaBanneri({ href, vihje }: { href: string; vihje: string | null }) {
  return (
    <PeliRivi href={href} entry="etusivu:mika-maa" data-paivan-peli="slotti" vari="#F08A5D" kuvanTausta="#0E3A5C" nimi="Mikä maa?" virke={!!vihje}
      otsikko={vihje ? `”${vihje}”` : "Tunnistatko päivän maan?"} nappi="Pelaa Mikä maa?"
      kuva={
        <svg className="tn-ri-maa" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx={200} cy={200} r={190} fill="none" stroke="#24527A" strokeWidth={1.5} strokeDasharray="4 8" />
          <circle cx={200} cy={200} r={150} fill="none" stroke="#2A5A7E" strokeWidth={1.5} strokeDasharray="4 8" />
          <circle cx={200} cy={200} r={112} fill="none" stroke="#4F7EA2" strokeWidth={2} strokeDasharray="6 8" />
          {/* Tunnuksen maa on keskitetty pisteeseen (220, 138); bannerissa (200, 200). */}
          <path d={MAA} transform="translate(-20 62)" fill="#F2EDE2" stroke="#F2EDE2" strokeWidth={2} strokeLinejoin="round" fillRule="evenodd" />
          <line x1={200} y1={66} x2={200} y2={94} {...TERRA} />
          <line x1={200} y1={306} x2={200} y2={334} {...TERRA} />
          <line x1={66} y1={200} x2={94} y2={200} {...TERRA} />
          <line x1={306} y1={200} x2={334} y2={200} {...TERRA} />
          <circle cx={200} cy={200} r={24} fill="#F08A5D" stroke="#F2EDE2" strokeWidth={5} />
          <text x={200} y={211} textAnchor="middle" fontFamily="Archivo Variable, Archivo, sans-serif" fontWeight={900} fontSize={32} fill="#0E3A5C">?</text>
        </svg>
      } />
  );
}
