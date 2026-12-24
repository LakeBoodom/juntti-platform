// LUONTO 2.0 (CD-paketti 1.3, Heikki 21.12.2026; lyhennetty 24.12.2026). Sivulla pelataan heti yksi visakysymys (kauden
// kysymys) ja päivän ääni. Kaikki muu on tavallisia kokoelmarungon kortteja (rk-a, kaksi saraketta puhelimessa) osioittain;
// osiosta näkyy puhelimessa neljä korttia ja "Näytä kaikki" avaa loput. Liian läheltä!, Eläinsprintti ja megavisa avautuvat
// pelattaviksi kortin paikalle (AvattavaPeli), koska niillä ei ole omaa sivua.
// Data tuotannon nykyisestä sisällöstä (lib/luonto2/data.ts); kausi valitaan selaimessa (components/tn20/luonto2/Kausi.tsx).
// Edellinen runkoversio (KokoelmaRunko + LUONTO-asetus) on git-historiassa; lib/kokoelmat/luonto.ts on yhä käytössä
// kokoelmarekisterissä ja haussa.
import "../../runko.css";
import "./luonto2.css";
import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import type { PelimuotoKortti, PelimuotoTyyppi } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import PelimuotoKuvio from "@/components/tn20/pelimuotokortti/PelimuotoKuvio";
import { KorttiA } from "@/components/tn20/runko/KokoelmaRunko";
import { runkoCond } from "@/components/tn20/runko/runkoFontti";
import { katko, pisinSana, type RunkoKortti } from "@/lib/kokoelmat/data";
import { LastenVisaKortti } from "@/components/tn20/lapset/LastenKortit";
import { haeLastenVisat } from "@/lib/lapset/data";
import { helsinginPaiva } from "@/lib/aika";
import { jarjesta, kaksiTotta, kumpi } from "@/lib/luontopelit";
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import { haeAaniPankki, haeKaudet, haeLuontoPankki, haeVierailut, kuvaKierros, avausKortti, megaAvaus, visaKortti, type PankkiVisa } from "@/lib/luonto2/data";
import { KAUDET, kausiPaivalle, paivaNumero, type KausiAvain } from "@/lib/luonto2/kausi";
import { METSO_TALVI, rajausKuvalle } from "@/lib/luonto2/rajaukset";
import type { KuvaLaji, VisaKortti } from "@/lib/luonto2/tyypit";
import KorttiVisa, { LuontoJatko, MEGA_SLUG } from "@/components/tn20/luonto2/KorttiVisa";
import KuvaPeli from "@/components/tn20/luonto2/KuvaPeli";
import PaivanAani from "@/components/tn20/luonto2/PaivanAani";
import RunkoNaytaKaikki from "@/components/tn20/runko/RunkoNaytaKaikki";
import AvattavaPeli from "@/components/tn20/luonto2/AvattavaPeli";
import { KausiKortti, KausiLinkki, KausiOsio, LuontoOsio, Osio, type Lohko } from "@/components/tn20/luonto2/Kausi";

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
   "haaste:*" = päivän haaste (Kaksi totta, Kumpi?, Järjestä), "nosto:<slug>" = toisen kokoelman visa, "tupla" = Tupla tai kuitti. */
type Aihe = { id: string; otsikko: string; lohkot: string[] };
const OSIOT: Aihe[] = [
  /* Rytmi: osio alkaa tai päättyy pelillä, jotta osioiden rajalle ei kerry kolmea visaa peräkkäin. */
  {
    id: "elaimet", otsikko: "Metsän asukkaat",
    lohkot: [
      "suomen-suurpedot-visa-tunnetko-huippupedot", "karhu-suomen-metsien-kuningas", "haaste:kumpi-elain",
      "suomen-elaimet-visa", "naali-tunturien-salaperainen-kettu",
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

const KUVAT: Record<Exclude<KuvaLaji, "liput">, { nimi: string; href: string }> = {
  linnut: { nimi: "Suomen linnut kuvista", href: "/kuvavisa/linnut" },
  elaimet: { nimi: "Suomen eläimet kuvista", href: "/kuvavisa/elaimet?alue=suomi" },
  kasvit: { nimi: "Kasvit kuvista", href: "/kuvavisa/kasvit" },
};


/** Pelin lähde mittaukseen (quiz_plays.entry, peli_tapahtumat.entry). */
const lahde = (lohko: "upotus" | "pelikortti" | "osio" | "loppu") => `kokoelma:luonto:${lohko}`;

/** Storagen kuva kortin kokoisena (360 px). */
const pieni = (url: string) => url.replace(/([?&]width=)\d+/, "$1360");

/** Luonnon visa rungon korttina. nro 0: katkaisun hoitaa LuontoOsio. */
const kortti = (k: VisaKortti, meta = ""): RunkoKortti => ({
  id: k.id, slug: k.slug, nimi: k.nimi, href: `/visa/${k.slug}`, kuva: k.kuva, kuvaPos: k.rajaus?.kapea.pos, meta, playCount: 0, muoto: "A", nro: 0,
});

/** Pelikortin sisältö samassa muodossa kuin visakortti (rk-a). Kuvio = pelimuodon oma väri ja piirros. */
function KortinSisus({ nimi, kuva, kuvio, meta, sovita, lahikuva }: { nimi: string; kuva?: string; kuvio?: PelimuotoTyyppi; meta?: string; sovita?: boolean; /** Liian läheltä!: kuva ei saa paljastaa eläintä. */ lahikuva?: boolean }) {
  return (
    <>
      <span className="rk-a-kuva" data-kuvio={kuvio} data-lahikuva={lahikuva || undefined} data-sovita={sovita || undefined} aria-hidden="true">
        {kuvio && <PelimuotoKuvio tyyppi={kuvio} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {kuva && <img src={kuva} alt="" loading="lazy" />}
      </span>
      <span className="rk-a-teksti">
        <h3 className="rk-a-nimi" style={{ "--lw": pisinSana(nimi) } as CSSProperties}>{katko(nimi, true)}</h3>
        {meta && <span className="tn-card-meta">{meta}</span>}
        <span className="tn-card-cta">Pelaa →</span>
      </span>
    </>
  );
}

const PeliKortti = ({ href, id, ...sisus }: { href: string; id?: string } & Parameters<typeof KortinSisus>[0]) => (
  <a className="rk-a" id={id} href={href}><KortinSisus {...sisus} /></a>
);

const LAJI: Record<PelimuotoTyyppi, string> = { "kaksi-totta": "Kaksi totta, yksi tarua", kumpi: "Kumpi?", jarjesta: "Järjestä" };
/** Päivän haaste korttina: otsikkona pelin kysymys. Kaksi totta kysyy aina samaa, joten sillä otsikkona on pelin nimi. */
const haasteKortti = (k: PelimuotoKortti | null) =>
  k && (
    <PeliKortti
      href={k.haaste?.href ?? k.href}
      kuvio={k.tyyppi}
      nimi={k.tyyppi === "kaksi-totta" ? LAJI[k.tyyppi] : k.otsikko}
      meta={k.tyyppi === "kaksi-totta" ? undefined : LAJI[k.tyyppi]}
    />
  );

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
    "haaste:kaksi-totta-3": haasteKortti(kt3),
    "haaste:kumpi-joki": haasteKortti(kumpiJoki),
    "haaste:kumpi-elain": haasteKortti(kumpiElain),
    "haaste:kumpi-siivet": haasteKortti(kumpiSiivet),
    "haaste:jarjesta-kansallispuistot": haasteKortti(jarjPuistot),
    "haaste:jarjesta-jarvet": haasteKortti(jarjJarvet),
    "haaste:jarjesta-tunturit": haasteKortti(jarjTunturit),
  };

  const nostoKortti = (slug: string) => {
    const k = nostot.get(slug);
    return k ? <KorttiA v={kortti(k, k.kokoelma?.nimi)} /> : null;
  };

  /** Osion lohkot korteiksi. slug = Luonnon oma visa: kauden osioon nostettu visa ei toistu aiheosiossa (LuontoOsio). */
  const lohko = (l: string): Lohko[] => {
    if (l.startsWith("haaste:")) return haasteet[l] ? [{ avain: l, kortti: haasteet[l] }] : [];
    if (l.startsWith("nosto:")) {
      const n0 = nostoKortti(l.slice(6));
      return n0 ? [{ avain: l, kortti: n0 }] : [];
    }
    if (l === "tupla") return [{ avain: l, kortti: <PeliKortti href="/peli/tupla-tai-kuitti/luonto" nimi="Tupla tai kuitti: Luonto" kuva="/20/tupla/ikoni-kapy.webp" sovita /> }];
    const v = visat.get(l);
    const k = v ? visaKortti(v) : null;
    return k ? [{ avain: l, slug: l, kortti: <KorttiA v={kortti(k)} /> }] : [];
  };

  /* Kaikki pelit samassa osiossa. Kolme peliä, joilla ei ole omaa sivua, avautuvat pelattaviksi kortin paikalle. */
  const pelikortit: Lohko[] = [
    ...(lahelta[0] ? [{
      avain: "lahelta",
      kortti: (
        <AvattavaPeli id="haasteet" kortti={<KortinSisus nimi="Liian läheltä!" kuva={pieni(lahelta[0].kuva)} lahikuva />}>
          <KuvaPeli laji="elaimet" siemen={`lahelta-${iso}`} eka={lahelta[0]} muoto="lahelta" nimi="Liian läheltä!" maara={5} avain="liian-lahelta" kuvavisaHref={KUVAT.elaimet.href} />
        </AvattavaPeli>
      ),
    }] : []),
    ...(sprintti[1] ? [{
      avain: "sprintti",
      kortti: (
        <AvattavaPeli kortti={<KortinSisus nimi="Eläinsprintti" kuva={pieni(sprintti[0].kuva)} meta="4 sekuntia per kuva" />}>
          <KuvaPeli
            laji="elaimet" siemen={`sprintti-${iso}`} eka={sprintti[1]} muoto="sprintti" nimi="Eläinsprintti" maara={10} avain="elainsprintti"
            promo={{ src: sprintti[0].kuva, pois: sprintti[0].oikea }} kuvavisaHref={KUVAT.elaimet.href}
          />
        </AvattavaPeli>
      ),
    }] : []),
    ...([["linnut", linnut], ["kasvit", kasvit], ["elaimet", elaimet]] as const).flatMap(([laji, eka]) =>
      eka[0] ? [{ avain: laji, kortti: <PeliKortti id={laji === "linnut" ? "kuvat" : undefined} href={KUVAT[laji].href} nimi={KUVAT[laji].nimi} kuva={pieni(eka[0].kuva)} /> }] : []),
    ...[ktPika, kumpiPika].flatMap((k, i) => (k ? [{ avain: `pika-${i}`, kortti: haasteKortti(k) }] : [])),
  ];
  const mega = megaKortti(pankki, iso);
  if (mega) {
    /* Neljän ensimmäisen joukossa: navigaation Haasteet, Kuvat ja Megavisa vievät aina näkyvään korttiin. */
    pelikortit.splice(3, 0, {
      avain: "mega",
      kortti: (
        <AvattavaPeli id="megavisa" kortti={<KortinSisus nimi="Luonnon megavisa" kuva="/20/teema-luonto.webp" meta="20 tai 50 kysymystä" />}>
          <KorttiVisa kortti={mega} avain="mega" muoto="mega" megaValinta={[20, 50]} tunnus={<span className="ln-tunnus ln-tunnus--mega">Megavisa · {pankki.length} visaa</span>} />
        </AvattavaPeli>
      ),
    });
  }

  /* Kauden osio: kaikkien kausien visakortit valmiina, selain valitsee kuluvan kauden (LuontoOsio). */
  const kaudenKortit = Object.fromEntries(KAUDET.map((k) => [k.avain, kaudet[k.avain].muut.map((m) => ({ avain: m.slug, kortti: <KorttiA v={kortti(m)} /> }))])) as Record<KausiAvain, Lohko[]>;
  const talvisota = nostoKortti("talvisota-visa");
  const kausiLisat: Lohko[] = [...(kt2 ? [{ avain: "kt2", kortti: haasteKortti(kt2) }] : []), ...(talvisota ? [{ avain: "talvisota", kortti: talvisota }] : [])];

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

  return (
    <main id="main" className={`ln-sivu ln-sivu--runko ${runkoCond.variable}`}>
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
          <section className="ln-alku" aria-labelledby="alku-h" data-tn-entry={lahde("upotus")}>
            {/* Otsikkotaso h1 → h2 → h3 (Lighthouse heading-order); näkyvä otsikko olisi aputeksti (UI-sääntö 9). */}
            <h2 id="alku-h" className="ln-sr">Päivän tehtävät</h2>
            <KausiKortti kaudet={kaudet} alku={kausi.avain} />
            {aanet.length > 0 && <PaivanAani pankki={aanet} kausi={kausi.avain} />}
          </section>

          <div className="rk ln-rk">
            <Osio id="pikapelit" otsikko="Pikapelit" lohkot={pelikortit} entry={lahde("pelikortti")} />
            <KausiOsio kaudet={kaudet} alku={kausi.avain} kortit={kaudenKortit} lisat={kausiLisat} entry={lahde("osio")} />
            {OSIOT.map((o) => (
              <LuontoOsio key={o.id} id={o.id} otsikko={o.otsikko} lohkot={o.lohkot.flatMap(lohko)} kaudet={kaudet} alku={kausi.avain} entry={lahde("osio")} />
            ))}
          </div>

          {lapset.length > 0 && (
            <section id="lapset" className="ln-osio" aria-labelledby="lapset-h" data-tn-entry={lahde("loppu")}>
              <div className="lps-saareke ln-lapset rk-osio" data-osio="lapset">
                <div className="ln-lapset-yla">
                  <h2 id="lapset-h" className="ln-h2">Lasten luontovisat</h2>
                  <a href="/lapset">Kaikki lasten visat <span aria-hidden="true">→</span></a>
                </div>
                <ul className="lps-visat">
                  {lapset.map((v, i) => <li key={v.slug} className={i >= 4 ? "rk-yli-p" : undefined}><LastenVisaKortti v={v} yhdenAiheen /></li>)}
                </ul>
                <RunkoNaytaKaikki maara={lapset.length} puhelin={lapset.length > 4} mobiili={false} desktop={false} />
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
