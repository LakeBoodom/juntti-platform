// SANAETSIVÄN KUVA-ALUE (Claude Design 30.12.2026): arvausrivi, jossa osa kirjaimista on osunut, ja seuraava arvaus kesken. Suurennuslasi
// on seuraavassa tyhjässä ruudussa. Tehty: ratkaistu kuvio ilman kirjaimia, koska kortti ei saa näyttää keskeneräistä arvausta eikä
// vihjata sanaan. Esimerkkisanat eivät liity päivän vastaukseen.
type Ruutu = [tila: "c" | "p" | "a" | "k" | "e" | "", kirjain?: string];
const KESKEN: Ruutu[][] = [
  [["c", "K"], ["p", "I"], ["c", "R"], ["a", "J"], ["a", "A"]],
  [["k", "K"], ["k", "O"], ["k", "R"], ["e"], [""]],
  [[""], [""], [""], [""], [""]],
];
const TEHTY: Ruutu[][] = [
  [["c"], ["p"], ["c"], ["a"], ["a"]],
  [["c"], ["c"], ["c"], ["c"], ["c"]],
  [[""], [""], [""], [""], [""]],
];
const Suurennuslasi = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>;

export default function SanaKuva({ tehty }: { tehty?: boolean }) {
  return (
    <>
    {!tehty && <span className="ss-tila">Arvaus 2/6</span>}
    <span className="ss-rivit">
      {(tehty ? TEHTY : KESKEN).map((rivi, r) => (
        <span key={r} className="ss-rivi" data-lisa={r === 2 || undefined}>{rivi.map(([t, k], i) => <i key={i} data-t={t || undefined}>{t === "e" ? <Suurennuslasi /> : k}</i>)}</span>
      ))}
    </span>
    </>
  );
}
