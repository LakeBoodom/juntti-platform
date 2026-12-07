// AIKAMATKA-HUBI /aikamatka (CD kierros 2, Heikki 7.12.2026) hub-rungolla:
//   1. Hero: kuva (Laura ja Mikko valokuva-albumin kanssa) + nimi + intro + vuosivalitsin (laskurin rulla).
//   2. Vuosikymmenet hubin riveinä (vuosikymmensivulle), vain vuosikymmenet, joilla on visoja.
//   3. Kaikki vuodet vuosikymmenittäin; vuodet ilman visaa katkoviivalla, ei linkkejä.
//   4. Näin pelaat kolmena korttina.
// Poikkeamat CD-paketista (Heikki hyväksyi 7.12.): ei maistiaista eikä synttärivisaa (vaihe 4), vuosikymmenet
// hubin riveinä, valitsimen otsikko vain ruudunlukijalle. Vuodet vuosikorteista (lib/aikamatkaKortit.ts), ei kovakoodattuina.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import HubHero from "@/components/tn20/korttirivi/HubHero";
import HubRivit, { type RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import Vuosivalitsin from "@/components/tn20/aikamatka/Vuosivalitsin";
import "@/components/tn20/aikamatka/aikamatka.css";
import { jakoMeta } from "@/lib/jakoMeta";
import { tanaan } from "@/lib/henkilo";
import {
  AIKAMATKA_JULKAISTU, AIKAMATKA_POLKU, VUOSIKYMMENET, aikamatkaNakyvissa, vuosiPolku, vuosikymmen, vuosikymmenPolku, vuosikymmenenVuodet,
} from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";

export const revalidate = 300;

const TITLE = "Aikamatka – tietovisoja eri vuosilta | Tietoniekka";
const KOROSTUS = "Valitse vuosi. Mitä silloin tapahtui?";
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

  const rivit: RiviKortti[] = kymmenet.map((d) => ({
    href: vuosikymmenPolku(d.alku),
    kuva: null,
    kuvaton: d.nimi,
    nimi: d.nimi,
    rivi: d.kuvaus,
  }));

  return (
    <PeliKehys iho="tumma">
      <Crumbs items={[{ label: "Aikamatka" }]} />
      <main>
        <div className="hub">
          <HubHero
            kuva={{
              src: "/20/aikamatka/hero.webp",
              srcSet: "/20/aikamatka/hero-900.webp 900w, /20/aikamatka/hero.webp 1672w",
              alt: "Laura ja Mikko näyttävät valokuva-albumista kuvaa itsestään nuorina",
              width: 1672,
              height: 941,
              pos: "center 35%",
            }}
            nimi="Aikamatka"
            korostus={KOROSTUS}
            intro={INTRO}
            lisa={lista.length ? `${lista.length} vuotta · ${lista[0]}–${lista[lista.length - 1]}` : undefined}
            cta={<Vuosivalitsin vuodet={lista} tamaVuosi={tamaVuosi} />}
          />

          {rivit.length ? (
            <section className="hub-osio" aria-labelledby="am-vuosikymmenet">
              <h2 className="hub-h2" id="am-vuosikymmenet">Vuosikymmenet</h2>
              <HubRivit kortit={rivit} nimi="Vuosikymmenet" eager={0} />
            </section>
          ) : null}

          {kymmenet.length ? (
            <section className="hub-osio" aria-labelledby="am-kaikki">
              <h2 className="hub-h2" id="am-kaikki">Kaikki vuodet</h2>
              <div className="am-kaikki">
                {kymmenet.map((d) => (
                  <div key={d.alku} className="am-kaikki-ryhma" style={{ ["--am-c" as string]: d.vari }}>
                    <h3>{d.nimi}</h3>
                    <div className="am-vuodet">
                      {vuosikymmenenVuodet(d.alku, tamaVuosi)
                        .map((y) =>
                          valmiit.has(y) ? (
                            <a key={y} className="am-chip am-chip--vuosi" style={{ ["--am-c" as string]: d.vari }} href={vuosiPolku(y)}>
                              {y}
                            </a>
                          ) : (
                            <span key={y} className="am-chip am-chip--vuosi am-chip--tulossa" style={{ ["--am-c" as string]: d.vari }}>
                              <span className="am-sr">Tulossa: </span>
                              {y}
                            </span>
                          ),
                        )}
                    </div>
                  </div>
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
