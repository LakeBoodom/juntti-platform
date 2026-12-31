// KAHVISUDOKUN JAKOKUVA 1200 × 630 (Claude Design 30.12.2026, arkin Jakokuva-välilehti). Satori: vain flex ja sisäiset tyylit.
import { Kuppi, KuppiU } from "@/components/tn20/alypelit/kahvisudoku/Kuvio";
import { KAHVISUDOKU } from "./asetukset";
import { KUVIO } from "./kuvio";

const RUUTU = 65, LAUTA = 6 * RUUTU + 14;
const raja = (n: number, k: number) => ((n + 1) % k === 0 && n < 5 ? 3 : 1);

export function Jakokuva({ leveys, korkeus }: { leveys: number; korkeus: number }) {
  return (
    <div style={{ width: leveys, height: korkeus, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "60px 64px", background: "#2e1a10", color: "#f4efe1", fontFamily: "Barlow" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 510 }}>
        <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 26, letterSpacing: 4, textTransform: "uppercase" }}>Tietoniekka · Älypelit</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 96, lineHeight: 1, letterSpacing: -1 }}>
            {KAHVISUDOKU.nimi.slice(0, -1)}
            <div style={{ display: "flex", marginLeft: 3, marginBottom: 11 }}><KuppiU leveys={70} korkeus={82} vari="#f4efe1" /></div>
          </div>
          <div style={{ display: "flex", marginTop: 18, fontWeight: 700, fontSize: 38 }}>{KAHVISUDOKU.jako.yla}</div>
        </div>
        <div style={{ display: "flex", fontWeight: 700, fontSize: 28 }}>{KAHVISUDOKU.jako.ala}</div>
      </div>
      <div style={{ display: "flex", position: "relative", width: LAUTA + 18, height: LAUTA + 18, marginRight: 44, border: "9px solid #f6ecd9", borderRadius: 6, background: "#2e1a10", transform: "rotate(-1.5deg)" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: 4 }}>
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <div key={r} style={{ display: "flex", marginBottom: raja(r, 2) }}>
              {KUVIO.slice(r * 6, r * 6 + 6).map(({ d, o, v, s }, c) => (
                <div key={c} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: RUUTU, height: RUUTU, marginRight: raja(c, 3), background: s ? "#ffcf5c" : v ? "#ead9bd" : "#f6ecd9", color: o ? "#3a2fc4" : "#2e1a10", fontFamily: o ? "Barlow" : "Archivo Condensed", fontWeight: o ? 700 : 900, fontSize: 42, ...(s ? { border: "4px solid #3a2fc4" } : {}) }}>{d}</div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", position: "absolute", top: -70, right: -72 }}><Kuppi koko={152} /></div>
        <div style={{ display: "flex", position: "absolute", top: 60, left: -58, width: 18, height: 300, borderRadius: 9, transform: "rotate(-8deg)", background: "linear-gradient(#3a2fc4 0%, #3a2fc4 76%, #f6ecd9 76%, #f6ecd9 91%, #7a4a2a 91%)" }} />
      </div>
    </div>
  );
}
