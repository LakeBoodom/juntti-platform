// Pelaajan vastaukset tuloskortissa: ✓/✕-ruudut yhtenä painikkeena, joka avaa läpikäynnin (kuvavisat ja viikkovisa).
export type TulosVastaus = "ok" | "bad" | "skipped" | undefined;

export default function Vastausruudut({ vastaukset, avaa }: { vastaukset: TulosVastaus[]; avaa: (i: number, el: HTMLElement) => void }) {
  const oikein = vastaukset.filter((v) => v === "ok").length;
  return (
    <button
      type="button" className="tr-vastaukset" aria-label={`Vastauksesi: ${oikein} oikein, ${vastaukset.length - oikein} väärin`}
      onClick={(e) => avaa(Math.max(0, vastaukset.findIndex((v) => v === "bad")), e.currentTarget)}
    >
      <span className="tr-ruudut" aria-hidden="true">
        {vastaukset.map((v, i) => <span key={i} data-tila={v === "ok" ? "ok" : v === "bad" ? "bad" : "ohi"}>{v === "ok" ? "✓" : v === "bad" ? "✕" : "–"}</span>)}
      </span>
      <span>Näytä <span aria-hidden="true">▾</span></span>
    </button>
  );
}
