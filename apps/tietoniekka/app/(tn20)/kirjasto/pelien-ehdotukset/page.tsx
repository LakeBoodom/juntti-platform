// PELIEN EHDOTUKSET /kirjasto/pelien-ehdotukset (30.12.2026, sarakkeet Heikki 1.1.2027): mitä jokaisen pelin jälkeen näytetään kävijälle,
// joka ei ole pelannut vielä mitään (Kokeile visaa, kokoelma, Kokeile heti), sekä kokoelmien ankkurivisat.
// Sisäinen sivu kuten /kirjasto/suositukset: noindex, ei linkkejä, ei sivukartassa.
import "@/components/tn20/runko3/runko3.css";
import "../kirjasto.css";
import "../suositukset/suositukset.css";
import type { Metadata } from "next";
import { helsinginPaiva } from "@/lib/aika";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { ANKKURIT, juhlatJarjestyksessa, kuuluuAiheeseen } from "@/lib/suositukset/ankkurit";
import { bannerinMaara } from "@/lib/promo/bannerinNimi";
import { haeEhdokkaat, haeNostot } from "@/lib/suositukset/jatko";
import { kokoaKokeiltavat, valitseJatko, YLEISIA_VAHINTAAN } from "@/lib/suositukset/jatkoValinta";
import { SAANIEKKA } from "@/lib/suositukset/pelikaistat";
import { kaikkiPelit } from "@/lib/suositukset/pelienJatko";
import { pelinNimi } from "@/lib/suositukset/pelit";
import { visanTaso } from "@/lib/suositukset/tasot";
import { lataaVisat } from "@/lib/visa3/samasta";

export const metadata: Metadata = { title: "Pelien ehdotukset", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Rivi = { peli: string; aihe: string; visa: string; varalla: string[]; kokoelma: string; visat: string[]; pelit: string[] };
async function rivi(peli: string, iso: string): Promise<Rivi> {
  /* Sääniekalla on omat ehdotuksensa: säävisat riveinä ja kaksi leveää pelikaistaa. */
  if (peli === SAANIEKKA) {
    const e = await haeEhdokkaat(iso), v = valitseJatko(e, null);
    return { peli, aihe: e.otsikko, visa: "Ei, omat ehdotukset", varalla: [], kokoelma: "Ei", visat: v.visat.map((x) => x.nimi), pelit: [v.eka?.nimi, v.toka?.nimi].filter((x): x is string => !!x) };
  }
  const e = await haeNostot(peli, iso), kokeile = e.kokeile.filter((v) => v.id !== e.paivanVisa?.id);
  const visat = (e.banneri?.visat ?? []).filter((v) => v.id !== kokeile[0]?.id && v.id !== e.paivanVisa?.id);
  const promot = (l: typeof e.aihepelit) => l.flatMap(({ laji, pelattu, promo }) => ("promo" in promo ? [{ laji, pelattu, promo: promo.promo }] : []));
  return {
    peli, aihe: e.otsikko, visa: kokeile[0]?.nimi ?? "Ei", varalla: kokeile.slice(1, 5).map((v) => v.nimi),
    kokoelma: e.banneri?.nimi ?? "Ei", visat: visat.slice(0, bannerinMaara(visat.length)).map((v) => v.nimi),
    pelit: kokoaKokeiltavat({ aihepelit: promot(e.aihepelit), paivanPelit: promot(e.paivanPelit), taytto: e.taytto }, null).map((p) => `${p.nimi}${p.tagi ? ` (${p.tagi})` : ""}`),
  };
}

export default async function PelienEhdotukset() {
  const { iso } = helsinginPaiva();
  const [rivit, visat] = await Promise.all([
    Promise.all(kaikkiPelit().map((peli) => rivi(peli, iso))),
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
      <p>Mitä kunkin pelin jälkeen näkyy, kun kävijä ei ole pelannut vielä mitään. Pelatut korvautuvat seuraavilla.</p>
      <div className="suos-taulu">
        <table>
          <caption>{rivit.length} peliä</caption>
          <thead><tr><th>Peli</th><th>Kokeile visaa</th><th>Kokoelma</th><th>Kokeile heti</th></tr></thead>
          <tbody>
            {rivit.map((r) => (
              <tr key={r.peli} data-peli={r.peli}>
                <td>{pelinNimi(r.peli)}<br /><small>{r.aihe}</small></td>
                <td>{r.visa}{r.varalla.length > 0 && <><br /><small>Varalla: {r.varalla.join(" · ")}</small></>}</td>
                <td>{r.kokoelma}<br /><small>{r.visat.join(" · ")}</small></td>
                <td>{r.pelit.join(" · ")}</td>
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
