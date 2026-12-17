// KARTTAPELIEN JAKOKUVIEN MERKKI (Karttapelit 2.4 §8, Heikki 17.12.2026): pieni Tietoniekka-logo ja pelin nimi vasempaan
// yläkulmaan. Sama ilme kaikissa karttapelien jakokuvissa (app/og/reitti, app/og/junankuljettaja, app/og/mika-maa).
// Satori-JSX: vain flex-asettelu. Fontit (Archivo Condensed 900, Barlow 800) annetaan ImageResponselle kutsujassa.

const KERMA = "#F5F0E6", KULTA = "#E8A320";

export function Merkki({ peli }: { peli: string }) {
  return (
    <div style={{ position: "absolute", left: 28, top: 26, display: "flex", alignItems: "center", gap: 14, height: 54, padding: "0 22px", borderRadius: 999, background: "rgba(12,20,28,0.86)" }}>
      <div style={{ display: "flex", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 28, lineHeight: 1 }}>
        <span style={{ color: KULTA }}>TIETO</span>
        <span style={{ color: KERMA }}>NIEKKA</span>
      </div>
      <div style={{ display: "flex", width: 2, height: 22, background: "rgba(245,240,230,0.35)" }} />
      <div style={{ display: "flex", fontFamily: "Barlow", fontWeight: 800, fontSize: 22, letterSpacing: 2.6, color: KERMA }}>{peli.toUpperCase()}</div>
    </div>
  );
}
