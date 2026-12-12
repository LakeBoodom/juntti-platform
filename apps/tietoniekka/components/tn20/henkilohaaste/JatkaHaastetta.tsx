// Järjestä-pelin tuloksesta takaisin henkilöhaasteeseen (pilotti 12.12.2026).
import "./henkilohaaste.css";

export default function JatkaHaastetta({ slug, nimi }: { slug: string; nimi: string }) {
  return (
    <a className="hh-jatka" href={`/henkilo/${encodeURIComponent(slug)}#pelit`} data-tn-entry="henkilohaaste:paluu">
      <span><span className="hh-jatka-laji">Henkilöhaaste</span>{nimi}</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}
