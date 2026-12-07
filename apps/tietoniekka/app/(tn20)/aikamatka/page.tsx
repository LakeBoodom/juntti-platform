// AIKAMATKA-HUBI /aikamatka (CD kierros 2, Heikki 7.12.2026):
//   1. Hero (AikamatkaHero): koko sivun levyinen kuvanauha (Laura ja Mikko valokuva-albumin kanssa), paneelissa nimi,
//      intro, kehote ja vuosivalitsin, jossa vuosi valmiina. Fokus on tietty vuosi: heron ainoa tehtävä on vuoden valinta.
//   2. Vuodet vuosikymmenittäin: yksi haitari, vuosikymmen = selausapu vuoden löytämiseen; auki vuosichipit ja
//      vuosikymmenen oma peli toissijaisena linkkinä. Ei erillistä Vuosikymmenet-listaa (ei toistoa, Heikki 7.12.).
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
const KOROSTUS = "Muistatko, mitä silloin tapahtui?";
const KEHOTE = "Valitse vuosi ja lähde aikamatkalle"; // väliaikainen teksti (Heikki 7.12.)
const INTRO = "Pelaa syntymävuotesi, nuoruutesi suosikkivuosi, hääpäiväsi tai vuosi, josta luulet muistavasi kaiken.";

export async function generateMetadata(): Promise<Metadata> {
  const description = "Valitse vuosi ja pelaa sen tapahtumista: urheilua, musiikkia, tv:tä ja uutisia Suomesta ja maailmalta. Ilmainen, ei kirjautumista.";
  return {
    title: { absolute: TITLE },
    description,
    alternates: { canonical: AIKAMATKA_POLKU },
    ...jakoMeta({ title: "Aikamatka", description, url: AIKAMATKA_POLKU, kuva: "/og/sivu/aikamatka" }),
    ...(AIKAMATKA_JULKAISTU ? {} : { robots: { index: false, follow: false } }),
  };
}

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
          lisa={lista.length ? `${lista.length} vuotta · ${lista[0]}–${lista[lista.length - 1]}` : undefined}
          vuodet={lista}
          tamaVuosi={tamaVuosi}
        />
        <div className="hub am-hub">
          {kymmenet.length ? (
            <section className="hub-osio" aria-labelledby="am-kaikki">
              <h2 className="hub-h2" id="am-kaikki">Vuodet vuosikymmenittäin</h2>
              <div className="am-kaikki">
                {kymmenet.map((d) => (
                  <details key={d.alku} className="am-kymmen" style={{ ["--am-c" as string]: d.vari }}>
                    <summary>
                      <span className="am-kymmen-vari" aria-hidden="true" />
                      <span className="am-kymmen-teksti">
                        <span className="am-kymmen-nimi">{d.nimi}</span>
                        <span className="am-kymmen-kuvaus">{d.kuvaus}</span>
                      </span>
                      <svg className="am-kymmen-nuoli" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                    </summary>
                    <div className="am-kymmen-sisus">
                      <div className="am-vuodet">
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
                      {kymmenPelit.has(d.alku) ? (
                        <a className="am-kymmen-peli" href={vuosikymmenPolku(d.alku)}>Pelaa koko {d.nimi} →</a>
                      ) : null}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          <NainPelaat
            className="hub-nain"
            kohdat={[
              {
                merkki: lista.length ? String(lista.length) : { kuvake: "kello" },
                otsikko: "Valitse vuosi",
                teksti: "Syntymävuosi, hääpäivä, ylioppilasvuosi tai mikä tahansa vuosi, josta luulet tietäväsi kaiken.",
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
