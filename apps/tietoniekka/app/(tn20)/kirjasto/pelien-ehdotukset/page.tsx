// PELIEN EHDOTUKSET /kirjasto/pelien-ehdotukset (ehdotusmalli, kierros 2, 30.12.2026): mitä jokaisen pelin jälkeen ehdotetaan kävijälle,
// joka ei ole pelannut vielä mitään, sekä kokoelmien ankkurivisat. Y = yleinen visa, K = kohdevisa (lib/suositukset/tasot.ts).
// Sisäinen sivu kuten /kirjasto/suositukset: noindex, ei linkkejä, ei sivukartassa.
import "@/components/tn20/runko3/runko3.css";
import "../kirjasto.css";
import "../suositukset/suositukset.css";
import type { Metadata } from "next";
import { helsinginPaiva } from "@/lib/aika";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { ANKKURIT, juhlatJarjestyksessa, kuuluuAiheeseen } from "@/lib/suositukset/ankkurit";
import { haeEhdokkaat } from "@/lib/suositukset/jatko";
import { valitseJatko, YLEISIA_VAHINTAAN, type VisaEhdokas } from "@/lib/suositukset/jatkoValinta";
import { kaikkiPelit } from "@/lib/suositukset/pelienJatko";
import { pelinNimi } from "@/lib/suositukset/pelit";
import { visanTaso } from "@/lib/suositukset/tasot";
import { lataaVisat } from "@/lib/visa3/samasta";

export const metadata: Metadata = { title: "Pelien ehdotukset", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const taso = (v: VisaEhdokas) => (v.kohde ? "K" : "Y");

export default async function PelienEhdotukset() {
  const { iso } = helsinginPaiva();
  const [rivit, visat] = await Promise.all([
    Promise.all(kaikkiPelit().map(async (peli) => { const e = await haeEhdokkaat(peli, iso); return { peli, e, ...valitseJatko(e, null) }; })),
    lataaVisat(),
  ]);
  const ankkurit = Object.entries(ANKKURIT).map(([slug, a]) => {
    const omat = visat.filter((v) => kuuluuAiheeseen(v, slug)), yleiset = omat.filter((v) => visanTaso(v).taso === "yleinen");
    const valitut = slug === "juhlat" ? juhlatJarjestyksessa(yleiset, iso).ankkurit : a.ankkurit.flatMap((s) => visat.find((v) => v.slug === s) ?? []);
    return { slug, nimi: KOKOELMA_KORTIT.find((k) => k.href.endsWith(`/${slug}`))?.nimi ?? slug, valitut: valitut.map((v) => v.display_title ?? v.title), yleisia: yleiset.length, kaikkiaan: omat.length };
  });
  return (
    <main className="kr3 kirjasto suos">
      <h1>Pelien ehdotukset</h1>
      <p>Mitä kunkin pelin jälkeen näkyy, kun kävijä ei ole pelannut vielä mitään. Pelatut korvautuvat seuraavilla. Y = yleinen visa, K = yhden seuran, henkilön, paikan, teoksen tai tapahtuman visa.</p>
      <div className="suos-taulu">
        <table>
          <caption>{rivit.length} peliä</caption>
          <thead><tr><th>Peli</th><th>Visat</th><th>1. pelikaista</th><th>2. pelikaista</th></tr></thead>
          <tbody>
            {rivit.map((r) => (
              <tr key={r.peli} data-peli={r.peli}>
                <td>{pelinNimi(r.peli)}<br /><small>{r.e.otsikko}</small></td>
                <td>{r.visat.map((v) => `${v.nimi} (${taso(v)})`).join(" · ")}</td>
                <td>{r.eka?.nimi ?? ""}<br /><small>Varalla: {r.e.aihepelit.filter((p) => p !== r.eka).map((p) => p.nimi).join(" · ") || "ei muita"}</small></td>
                <td>{r.toka?.nimi ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Ankkurit</h2>
      <p>Visat, jotka näkyvät aina rivin kärjessä. Juhlissa ne vaihtuvat kauden mukaan.</p>
      <div className="suos-taulu">
        <table>
          <thead><tr><th>Kokoelma</th><th>Ankkurit</th><th>Yleisiä visoja</th></tr></thead>
          <tbody>
            {ankkurit.map((a) => (
              <tr key={a.slug}><td>{a.nimi}</td><td>{a.valitut.join(" · ")}</td><td>{a.yleisia} / {a.kaikkiaan}{a.yleisia < YLEISIA_VAHINTAAN ? ", puutelistalla" : ""}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
