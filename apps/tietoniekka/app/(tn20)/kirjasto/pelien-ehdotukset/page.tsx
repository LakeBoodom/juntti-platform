// PELIEN EHDOTUKSET /kirjasto/pelien-ehdotukset (suosittelumalli, 30.12.2026): mitä jokaisen pelin jälkeen ehdotetaan kävijälle, joka
// ei ole pelannut vielä mitään. Sisäinen sivu kuten /kirjasto/suositukset: noindex, ei linkkejä, ei sivukartassa.
import "@/components/tn20/runko3/runko3.css";
import "../kirjasto.css";
import "../suositukset/suositukset.css";
import type { Metadata } from "next";
import { helsinginPaiva } from "@/lib/aika";
import { haeEhdokkaat } from "@/lib/suositukset/jatko";
import { valitseJatko } from "@/lib/suositukset/jatkoValinta";
import { kaikkiPelit } from "@/lib/suositukset/pelienJatko";
import { pelinNimi } from "@/lib/suositukset/pelit";

export const metadata: Metadata = { title: "Pelien ehdotukset", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PelienEhdotukset() {
  const { iso } = helsinginPaiva();
  const rivit = await Promise.all(kaikkiPelit().map(async (peli) => {
    const e = await haeEhdokkaat(peli, iso);
    return { peli, otsikko: e.otsikko, varalla: e.visat.length, ...valitseJatko(e, null) };
  }));
  return (
    <main className="kr3 kirjasto suos">
      <h1>Pelien ehdotukset</h1>
      <p>Mitä kunkin pelin jälkeen näkyy, kun kävijä ei ole pelannut vielä mitään. Pelatut korvautuvat seuraavilla.</p>
      <div className="suos-taulu">
        <table>
          <caption>{rivit.length} peliä</caption>
          <thead><tr><th>Peli</th><th>Visat</th><th>1. pelikaista</th><th>2. pelikaista</th></tr></thead>
          <tbody>
            {rivit.map((r) => (
              <tr key={r.peli}>
                <td>{pelinNimi(r.peli)}<br /><small>{r.peli} · {r.otsikko}, {r.varalla} visaa valittavana</small></td>
                <td>{r.visat.map((v) => v.nimi).join(" · ")}</td>
                <td>{r.eka?.nimi ?? ""}</td>
                <td>{r.toka?.nimi ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
