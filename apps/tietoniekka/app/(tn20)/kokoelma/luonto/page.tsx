// LUONTO 2.0 — esiversio (CD-paketti 1.3, Heikki 21.12.2026). Kokoelmasivu, jossa pelataan heti: kauden kysymys ja
// päivän ääni ylimpänä, sitten pelimuodot ja aiheosiot. Jokainen visakortti on pelattava kortissa (KorttiVisa), ja
// peli jatkuu samassa paikassa. Sivun rytmi (ALOITA §2): puhelimessa enintään kaksi tavallista visakorttia peräkkäin,
// desktopilla kahden kortin rivit vuorottelevat leveiden kuvapelien ja toisten kokoelmien nostojen kanssa.
// Data tuotannon nykyisestä sisällöstä (lib/luonto2/data.ts); kausi valitaan selaimessa (components/tn20/luonto2/Kausi.tsx).
// Edellinen runkoversio (KokoelmaRunko + LUONTO-asetus) on git-historiassa; lib/kokoelmat/luonto.ts on yhä käytössä
// kokoelmarekisterissä ja haussa.
import "./luonto2.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import PelimuotoKortit, { type PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { LastenVisaKortti } from "@/components/tn20/lapset/LastenKortit";
import { haeLastenVisat } from "@/lib/lapset/data";
import { helsinginPaiva } from "@/lib/aika";
import { jarjesta, kaksiTotta, kumpi } from "@/lib/luontopelit";
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import { haeAaniPankki, haeKaudet, haeLuontoPankki, haeVierailut, kuvaKierros, avausKortti, megaAvaus, type PankkiVisa } from "@/lib/luonto2/data";
import { kausiPaivalle, paivaNumero } from "@/lib/luonto2/kausi";
import { METSO_TALVI, rajausKuvalle } from "@/lib/luonto2/rajaukset";
import type { KuvaLaji, VisaKortti } from "@/lib/luonto2/tyypit";
import KorttiVisa, { LuontoJatko, MEGA_SLUG } from "@/components/tn20/luonto2/KorttiVisa";
import KuvaPeli from "@/components/tn20/luonto2/KuvaPeli";
import PaivanAani from "@/components/tn20/luonto2/PaivanAani";
import { KausiKortti, KausiLinkki, KausiOsio } from "@/components/tn20/luonto2/Kausi";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("luonto");
  const title = pc?.seo_title ?? "Suomen luonto — eläimet, kasvit ja ilmiöt";
  const description = pc?.seo_description ?? "Tietovisat suurpedoista lintuihin, soista revontuliin. Tunnetko lähimetsäsi?";
  const canonical = `${SITE_URL}/kokoelma/luonto`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/luonto" }) };
}

/* ─── Aiheosiot: visat toimituksen järjestyksessä, väleissä pelit ja toisten kokoelmien nostot ─────────────────────
   "haaste:*" = pelimuotokortti, "nosto:<slug>" = toisen kokoelman visa, "kuva:<laji>" = kuvapeli, "tupla" = Tupla tai kuitti. */
type Osio = { id: string; otsikko: string; lohkot: string[] };
const OSIOT: Osio[] = [
  /* Rytmi: osio alkaa tai päättyy pelillä, jotta osioiden rajalle ei kerry kolmea visaa peräkkäin. */
  {
    id: "elaimet", otsikko: "Metsän asukkaat",
    lohkot: [
      "suomen-suurpedot-visa-tunnetko-huippupedot", "karhu-suomen-metsien-kuningas", "haaste:kumpi-elain",
      "suomen-elaimet-visa", "naali-tunturien-salaperainen-kettu", "kuva:elaimet",
      "saimaan-norppa", "suomen-hyonteiset-pienen-vaen-suuret-temput", "nosto:clas-thunberg-pikaluistelun-legenda",
      "suomen-matelijat-ja-sammakot-selviytyjien-salaisuudet",
    ],
  },
  {
    id: "linnut", otsikko: "Siivet ja höyhenet",
    lohkot: ["haaste:kumpi-siivet", "suomen-linnut-visa", "tiedatko-metsosta-kaiken", "nosto:saa-ja-ilmakeha-taivaan-pikkuprintti", "suomen-pollot-yon-aanettomat-mestarit", "merikotka-visa"],
  },
  {
    id: "metsa", otsikko: "Metsään ja marjaan",
    lohkot: [
      "haaste:kaksi-totta-3", "suomen-marjat-visa", "suomen-suot-visa", "haaste:jarjesta-kansallispuistot", "suomen-metsat-visa",
      "suomen-kasvit-myrkkyja-taikaa-ja-pelastavia-jauhoja", "nosto:jonssi-tentissa-joensuu-visa", "suomen-sienet-visa", "suomen-kansallispuistot-visa",
    ],
  },
  {
    id: "vedet", otsikko: "Järviltä merelle",
    lohkot: ["haaste:kumpi-joki", "kuikka-visa", "suomen-kalat-visa", "haaste:jarjesta-jarvet", "jokien-salainen-elama-visa", "itameri-visa", "nosto:maailman-suurimmat-jarvet"],
  },
  {
    id: "tunturit", otsikko: "Tunturit ja taivas",
    lohkot: ["tunturin-salainen-elama-lappi-visa", "revontulet-tiedatko-mista-ne-tulevat", "haaste:jarjesta-tunturit", "tupla"],
  },
];

/** Toisten kokoelmien nostojen paperisävyt (CD 1.2 .cross.winter/.wood/.wings/.forest). */
const SAVY: Record<string, string> = {
  "talvisota-visa": "talvi",
  "clas-thunberg-pikaluistelun-legenda": "talvi",
  "saa-ja-ilmakeha-taivaan-pikkuprintti": "siivet",
  "jonssi-tentissa-joensuu-visa": "metsa",
  "maailman-suurimmat-jarvet": "vesi",
};

const KUVAT: Record<Exclude<KuvaLaji, "liput">, { nimi: string; href: string }> = {
  linnut: { nimi: "Suomen linnut kuvista", href: "/kuvavisa/linnut" },
  elaimet: { nimi: "Suomen eläimet kuvista", href: "/kuvavisa/elaimet?alue=suomi" },
  kasvit: { nimi: "Kasvit kuvista", href: "/kuvavisa/kasvit" },
};

const haasteKortti = (k: PelimuotoKortti | null, nimi: string) => (k ? <PelimuotoKortit kortit={[k]} nimi={nimi} /> : null);

/** Megavisan ensimmäinen kysymys: toimituksen avausjoukosta päivittäin vaihtuva (lib/luonto2/avaukset.ts). */
function megaKortti(pankki: PankkiVisa[], iso: string): VisaKortti | null {
  /* Toimituksen avausjoukko (avaukset.ts); varalla lyhyt satunnainen kysymys. */
  const kaikki = pankki.flatMap((v) => v.kysymykset.filter((k) => k.teksti.length <= 110).map((k) => ({ ...k, visa: v.nimi })));
  const alku = megaAvaus(pankki, paivaNumero(iso)) ?? sekoitaSiemenella(kaikki, siemen(`mega-${iso}`))[0];
  return alku ? { slug: MEGA_SLUG, id: MEGA_SLUG, nimi: "Luonnon megavisa", kuva: null, maara: 50, alku } : null;
}

export default async function LuontoSivu() {
  const { iso } = helsinginPaiva();
  const n = paivaNumero(iso);
  const kausi = kausiPaivalle(iso);
  const [pankki, kaudet, vierailut, aanet, lapset, kuvaEka, pelit] = await Promise.all([
    haeLuontoPankki(),
    haeKaudet(iso),
    haeVierailut(),
    haeAaniPankki(),
    haeLastenVisat().then((l) => l.filter((v) => v.kokoelma === "luonto" && v.julkaistu)).catch(() => []),
    Promise.all([
      kuvaKierros("elaimet", `lahelta-${iso}`, 1),
      kuvaKierros("elaimet", `sprintti-${iso}`, 2),
      kuvaKierros("linnut", `linnut-${iso}`, 1),
      kuvaKierros("kasvit", `kasvit-${iso}`, 1),
      kuvaKierros("elaimet", `elaimet-${iso}`, 1),
    ]),
    Promise.all([
      kaksiTotta(n), kumpi(iso), kaksiTotta(n + 1), kaksiTotta(n + 2),
      kumpi(`${iso}-joki`, new Set(["river_length"])), kumpi(`${iso}-elain`, new Set(["species_weight_kg", "length_cm", "speed_kmh", "lifespan_years"])),
      kumpi(`${iso}-siivet`, new Set(["wingspan_cm"])),
      jarjesta(n, iso, "kansallispuistot-pinta-ala"), jarjesta(n, iso, "jarvet-pinta-ala"), jarjesta(n, iso, "tunturit-korkeus"),
    ]),
  ]);
  const visat = new Map(pankki.map((v) => [v.slug, v]));
  const nostot = new Map(vierailut.map((v) => [v.slug, v]));

  /* Sydäntalven pääkysymys (metso lumessa): talvikuva visan kesäisen kansikuvan sijaan, rajaus lib/luonto2/rajaukset.ts. */
  const metso = kaudet.sydantalvi.paa;
  if (metso?.slug === "tiedatko-metsosta-kaiken") kaudet.sydantalvi.paa = { ...metso, kuva: METSO_TALVI.iso, rajaus: rajausKuvalle(METSO_TALVI.iso) };

  const [lahelta, sprintti, linnut, kasvit, elaimet] = kuvaEka;
  const [ktPika, kumpiPika, kt2, kt3, kumpiJoki, kumpiElain, kumpiSiivet, jarjPuistot, jarjJarvet, jarjTunturit] = pelit;
  const haasteet: Record<string, ReactNode> = {
    "haaste:kaksi-totta-2": haasteKortti(kt2, "Kaksi totta, yksi tarua"),
    "haaste:kaksi-totta-3": haasteKortti(kt3, "Kaksi totta, yksi tarua"),
    "haaste:kumpi-joki": haasteKortti(kumpiJoki, "Kumpi?"),
    "haaste:kumpi-elain": haasteKortti(kumpiElain, "Kumpi?"),
    "haaste:kumpi-siivet": haasteKortti(kumpiSiivet, "Kumpi?"),
    "haaste:jarjesta-kansallispuistot": haasteKortti(jarjPuistot, "Järjestä"),
    "haaste:jarjesta-jarvet": haasteKortti(jarjJarvet, "Järjestä"),
    "haaste:jarjesta-tunturit": haasteKortti(jarjTunturit, "Järjestä"),
  };

  const kuvapeli = (laji: Exclude<KuvaLaji, "liput">, eka: (typeof kuvaEka)[number], avain: string) =>
    eka[0] ? (
      <KuvaPeli laji={laji} siemen={`${laji}-${iso}`} eka={eka[0]} muoto="tunnista" nimi={KUVAT[laji].nimi} maara={10} avain={avain} kuvavisaHref={KUVAT[laji].href} />
    ) : null;

  const nostoKortti = (slug: string) => {
    const k = nostot.get(slug);
    return k ? <KorttiVisa kortti={k} avain={`nosto-${slug}`} muoto="nosto" savy={SAVY[slug]} /> : null;
  };

  /** Osion lohkot ruudukkoon. Visakortti puolikkaaseen paikkaan, kuvapeli ja nosto leveään (desktopilla koko rivi). */
  const lohko = (l: string): ReactNode => {
    if (l.startsWith("haaste:")) return haasteet[l] ? <div key={l} className="ln-paikka ln-paikka--haaste">{haasteet[l]}</div> : null;
    if (l.startsWith("nosto:")) {
      const s = l.slice(6), sisalto = nostoKortti(s);
      return sisalto ? <div key={l} className="ln-paikka ln-paikka--levea">{sisalto}</div> : null;
    }
    if (l === "kuva:elaimet") {
      const p = kuvapeli("elaimet", elaimet, "kuvat-elaimet");
      return p ? <div key={l} className="ln-paikka ln-paikka--levea">{p}</div> : null;
    }
    if (l === "tupla") {
      return (
        <div key={l} className="ln-paikka">
          <a className="ln-kortti ln-tupla" href="/peli/tupla-tai-kuitti/luonto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/20/tupla/ikoni-kapy.webp" alt="" width={96} height={96} loading="lazy" />
            <span>
              <span className="ln-tunnus ln-tunnus--tupla">Tupla tai kuitti</span>
              <span className="ln-kortti-nimi">Luonto</span>
              <span className="ln-tupla-cta">Pelaa <span aria-hidden="true">→</span></span>
            </span>
          </a>
        </div>
      );
    }
    const v = visat.get(l);
    const k = v ? avausKortti(v) : null;
    return k ? (
      <div key={l} className="ln-paikka" data-ln-slug={l}>
        <KorttiVisa kortti={k} avain={l} />
      </div>
    ) : null;
  };

  /* Pelaa seuraavaksi -jatko: sivun visat sivun järjestyksessä (kausi ensin). */
  const jatko: VisaKortti[] = [
    ...(kaudet[kausi.avain].paa ? [kaudet[kausi.avain].paa!] : []),
    ...kaudet[kausi.avain].muut,
    ...OSIOT.flatMap((o) => o.lohkot.flatMap((l) => {
      const v = visat.get(l);
      const k = v ? avausKortti(v) : null;
      return k ? [k] : [];
    })),
  ].filter((k, i, a) => a.findIndex((x) => x.slug === k.slug) === i);

  const mega = megaKortti(pankki, iso);
  const kausiValit = [
    { sisalto: haasteKortti(kt2, "Kaksi totta, yksi tarua") },
    { sisalto: nostoKortti("talvisota-visa"), levea: true },
  ].filter((x) => x.sisalto);

  return (
    <main id="main" className="ln-sivu">
      <KokoelmaLd avain="luonto" nimi="Luonto" polku="/kokoelma/luonto" />
      <Crumbs items={[{ label: "Kokoelmat", href: "/kokoelmat" }, { label: "Luonto" }]} />
      <LuontoJatko kortit={jatko}>
        <div className="ln-kehys">
          <h1 className="ln-h1" id="alku">Luonto</h1>
        </div>
        <nav className="ln-nav" aria-label="Luonnon osiot">
          <div className="ln-kehys ln-nav-sisus">
            <a href="#paivan-aani">Äänet</a>
            <a href="#haasteet">Haasteet</a>
            <a href="#kuvat">Kuvat</a>
            <a href="#pikapelit">Pikapelit</a>
            <a href="#megavisa">Megavisa</a>
            <KausiLinkki kaudet={kaudet} alku={kausi.avain} />
            <a href="#elaimet">Eläimet</a>
            <a href="#metsa">Metsä</a>
            <a href="#vedet">Vedet</a>
          </div>
        </nav>

        <div className="ln-kehys">
          <section className="ln-alku" aria-labelledby="alku-h">
            {/* Otsikkotaso h1 → h2 → h3 (Lighthouse heading-order); näkyvä otsikko olisi aputeksti (UI-sääntö 9). */}
            <h2 id="alku-h" className="ln-sr">Päivän tehtävät</h2>
            <KausiKortti kaudet={kaudet} alku={kausi.avain} />
            {aanet.length > 0 && <PaivanAani pankki={aanet} kausi={kausi.avain} />}
          </section>

          <section id="haasteet" className="ln-osio" aria-labelledby="haasteet-h">
            <h2 id="haasteet-h" className="ln-h2">Tarkka katse</h2>
            <div className="ln-ruudukko">
              {lahelta[0] && (
                <div className="ln-paikka">
                  <KuvaPeli laji="elaimet" siemen={`lahelta-${iso}`} eka={lahelta[0]} muoto="lahelta" nimi="Liian läheltä!" maara={5} avain="liian-lahelta" kuvavisaHref={KUVAT.elaimet.href} />
                </div>
              )}
              {sprintti[1] && (
                <div className="ln-paikka">
                  <KuvaPeli
                    laji="elaimet" siemen={`sprintti-${iso}`} eka={sprintti[1]} muoto="sprintti" nimi="Eläinsprintti" maara={10} avain="elainsprintti"
                    promo={{ src: sprintti[0].kuva, pois: sprintti[0].oikea }} kuvavisaHref={KUVAT.elaimet.href}
                  />
                </div>
              )}
            </div>
          </section>

          <KausiOsio kaudet={kaudet} alku={kausi.avain} valit={kausiValit} />

          <section id="kuvat" className="ln-osio" aria-labelledby="kuvat-h">
            <h2 id="kuvat-h" className="ln-h2">Tunnista kuvasta</h2>
            <div className="ln-ruudukko">
              {kuvapeli("linnut", linnut, "kuvat-linnut") && <div className="ln-paikka">{kuvapeli("linnut", linnut, "kuvat-linnut")}</div>}
              {kuvapeli("kasvit", kasvit, "kuvat-kasvit") && <div className="ln-paikka">{kuvapeli("kasvit", kasvit, "kuvat-kasvit")}</div>}
            </div>
          </section>

          <section id="pikapelit" className="ln-osio" aria-labelledby="pikapelit-h">
            <h2 id="pikapelit-h" className="ln-h2">Pikapelit</h2>
            <div className="ln-ruudukko">
              {ktPika && <div className="ln-paikka ln-paikka--haaste">{haasteKortti(ktPika, "Kaksi totta, yksi tarua")}</div>}
              {kumpiPika && <div className="ln-paikka ln-paikka--haaste">{haasteKortti(kumpiPika, "Kumpi?")}</div>}
            </div>
          </section>

          {mega && (
            <section id="megavisa" className="ln-osio" aria-labelledby="megavisa-h">
              <h2 id="megavisa-h" className="ln-h2">Luonnon megavisa</h2>
              <KorttiVisa
                kortti={mega}
                avain="mega"
                muoto="mega"
                megaValinta={[20, 50]}
                tunnus={<span className="ln-tunnus ln-tunnus--mega">Megavisa · {pankki.length} visaa</span>}
              />
            </section>
          )}

          <div className="ln-teemat">
            {OSIOT.map((o) => (
              <section key={o.id} id={o.id} className="ln-osio" aria-labelledby={`${o.id}-h`}>
                <h2 id={`${o.id}-h`} className="ln-h2">{o.otsikko}</h2>
                <div className="ln-ruudukko">{o.lohkot.map(lohko)}</div>
              </section>
            ))}
          </div>

          {lapset.length > 0 && (
            <section id="lapset" className="ln-osio" aria-labelledby="lapset-h">
              <div className="lps-saareke ln-lapset">
                <div className="ln-lapset-yla">
                  <h2 id="lapset-h" className="ln-h2">Lasten luontovisat</h2>
                  <a href="/lapset">Kaikki lasten visat <span aria-hidden="true">→</span></a>
                </div>
                <ul className="lps-visat">
                  {lapset.map((v) => <li key={v.slug}><LastenVisaKortti v={v} yhdenAiheen /></li>)}
                </ul>
              </div>
            </section>
          )}

          <footer className="ln-loppu">
            <a href="#alku">Takaisin ylös <span aria-hidden="true">↑</span></a>
          </footer>
        </div>
      </LuontoJatko>
    </main>
  );
}
