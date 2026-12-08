// AIKAMATKA-HUBI /aikamatka (CD kierros 2, Heikki 7.12.2026):
//   1. Hero (AikamatkaHero): koko sivun levyinen kuvanauha (Laura ja Mikko valokuva-albumin kanssa), paneelissa nimi,
//      intro, kehote ja vuosivalitsin, jossa vuosi valmiina. Fokus on tietty vuosi: heron ainoa tehtävä on vuoden valinta.
//   2. Vuodet vuosikymmenittäin: jokainen vuosikymmen auki olevana kuvakorttina (Heikki 7.12.: ei tilastomaista
//      haitaria). Oikea valokuva, vuosikymmenen nimi kuvan kulmassa ja vuodet kuvan alareunassa; kortin alla kuvaus
//      ja vuosikymmenen oma peli toissijaisena linkkinä. Kuvat lib/aikamatka.ts + lib/kuvalahteet.ts.
//   3. Näin pelaat kolmena korttina.
// Poikkeamat CD-paketista (Heikki hyväksyi 7.12.): ei maistiaista eikä synttärivisaa (vaihe 4). Vuodet vuosikorteista
// (lib/aikamatkaKortit.ts), ei kovakoodattuina.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import "@/components/tn20/korttirivi/hub.css";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import AikamatkaHero from "@/components/tn20/aikamatka/AikamatkaHero";
import "@/components/tn20/aikamatka/aikamatka.css";
import { jakoMeta } from "@/lib/jakoMeta";
import { tanaan } from "@/lib/henkilo";
import {
  AIKAMATKA_JULKAISTU, AIKAMATKA_POLKU, VUOSIKYMMENET, aikamatkaNakyvissa, vuosiPolku, vuosikymmen, vuosikymmenPolku, vuosikymmenenVuodet,
} from "@/lib/aikamatka";
import { haeVuodet, vuosikymmenenKysymykset } from "@/lib/aikamatkaKortit";

export const revalidate = 300;

const TITLE = "Aikamatka – tietovisoja eri vuosilta | Tietoniekka";
const KOROSTUS = "Kuinka paljon tiedät menneistä vuosista?";
const KEHOTE = "Valitse vuosi ja lähde aikamatkalle"; // väliaikainen teksti (Heikki 7.12.)
const INTRO = "Valitse syntymävuotesi, nuoruutesi suosikkivuosi, häävuotesi tai vuosi, josta luulet muistavasi kaiken."; // Heikki 7.12.

export async function generateMetadata(): Promise<Metadata> {
  const description = "Valitse vuosi ja pelaa sen tapahtumista: urheilua, musiikkia, tv:tä ja uutisia Suomesta ja maailmalta. Ilmainen, ei kirjautumista.";
  return {
    title: { absolute: TITLE },
    description,
    alternates: { canonical: AIKAMATKA_POLKU },
    ...jakoMeta({ title: "Aikamatka", description, url: AIKAMATKA_POLKU, kuva: "/og/aikamatka" }),
    ...(AIKAMATKA_JULKAISTU ? {} : { robots: { index: false, follow: false } }),
  };
}

const kymmenenNimi = (alku: number, nimi: string, vuodet: number[]) =>
  vuodet.length && vuodet[0] > alku ? `${vuodet[0]}–${vuodet[vuodet.length - 1]}` : nimi;

export default async function AikamatkaHub() {
  if (!aikamatkaNakyvissa()) notFound();
  const vuodet = await haeVuodet();
  const lista = vuodet.map((v) => v.vuosi);
  const valmiit = new Set(lista);
  const tamaVuosi = tanaan().y;
  const maarat = vuodet.map((v) => v.kysymyksia).sort((a, b) => a - b); // kysymysmäärä datasta (hub-runko §5)
  const kymmenet = VUOSIKYMMENET.filter((d) => lista.some((y) => vuosikymmen(y) === d.alku));

  /* Vuosikymmenen oma peli (D-kysymykset) vain, jos generaattori muodostaa sen. */
  const kymmenPelit = new Set(
    (await Promise.all(kymmenet.map(async (d) => ((await vuosikymmenenKysymykset(d.alku)) ? d.alku : null)))).filter((x) => x !== null),
  );

  return (
    <PeliKehys iho="tumma">
      <Crumbs items={[{ label: "Aikamatka" }]} />
      <main>
        <AikamatkaHero
          korostus={KOROSTUS}
          intro={INTRO}
          kehote={KEHOTE}
          vuodet={lista}
          tamaVuosi={tamaVuosi}
        />
        <div className="hub am-hub">
          {kymmenet.length ? (
            <section className="hub-osio" aria-labelledby="am-kaikki">
              <h2 className="hub-h2" id="am-kaikki">Vuodet vuosikymmenittäin</h2>
              <ul className="am-kymmenet" role="list">
                {kymmenet.map((d) => (
                  <li key={d.alku} className="am-kymmen" style={{ ["--am-c" as string]: d.vari }}>
                    <div className="am-kymmen-kuva">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/20/aikamatka/vuosikymmenet/${d.alku}-640.webp`}
                        srcSet={`/20/aikamatka/vuosikymmenet/${d.alku}-640.webp 640w, /20/aikamatka/vuosikymmenet/${d.alku}.webp 1200w`}
                        sizes="(min-width: 1200px) 400px, (min-width: 768px) 50vw, 100vw"
                        alt={d.kuvaAlt}
                        width={1200}
                        height={750}
                        loading="lazy"
                        decoding="async"
                      />
                      {/* Vajaa vuosikymmen (1910-luku = 1917–1919, Cowork-brief 8.12.2026): nimeksi vuosiväli. */}
                      <h3 className="am-kymmen-nimi">{kymmenenNimi(d.alku, d.nimi, vuosikymmenenVuodet(d.alku, tamaVuosi))}</h3>
                      <div className="am-vuodet am-kymmen-vuodet">
                        {vuosikymmenenVuodet(d.alku, tamaVuosi).map((y) =>
                          valmiit.has(y) ? (
                            <a key={y} className="am-chip am-chip--vuosi" href={vuosiPolku(y)}>
                              {y}
                            </a>
                          ) : (
                            <span key={y} className="am-chip am-chip--vuosi am-chip--tulossa">
                              <span className="am-sr">Tulossa: </span>
                              {y}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                    <div className="am-kymmen-ala">
                      <p className="am-kymmen-kuvaus">{d.kuvaus}</p>
                      {kymmenPelit.has(d.alku) ? (
                        <a className="am-kymmen-peli" href={vuosikymmenPolku(d.alku)}>Pelaa koko {d.nimi} →</a>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <NainPelaat
            className="hub-nain"
            kohdat={[
              {
                merkki: "’52", // vuosiluvun lyhenne kuvakkeena, ei lukumäärä (Heikki 7.12.)
                otsikko: "Valitse vuosi",
                teksti: "Käännä rullasta tai napauta vuotta vuosikymmenen kuvassa.", // ei toistoa heron kanssa (Heikki 7.12.)
              },
              {
                merkki: maarat.length ? (maarat[0] === maarat[maarat.length - 1] ? String(maarat[0]) : `${maarat[0]}–${maarat[maarat.length - 1]}`) : { kuvake: "vaihto" },
                otsikko: "Vuoden kysymykset",
                teksti: "Urheilua, musiikkia, tv:tä ja uutisia vuoden varrelta, Suomesta ja maailmalta.",
              },
              {
                merkki: { kuvake: "nuoli" },
                otsikko: "Haasta kaveri",
                teksti: "Jaa tuloksesi ja katso, muistaako kaveri saman vuoden paremmin.",
              },
            ]}
          />
        </div>
      </main>
    </PeliKehys>
  );
}
