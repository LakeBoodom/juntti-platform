// PORUKALLE-HUBI /peli/porukalle (pelimuotojen vaihe 6b, 1.1.2027): perhehubi yhteisellä pohjalla (components/tn20/hubi/Hubipohja.tsx).
// Ei päivän peliä: herossa juontajat, kärjessä kauden visapaketti. Osiot ja kortit: lib/porukalle.ts. Sivu on staattinen (ISR).
import type { Metadata } from "next";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import Crumbs from "@/components/tn20/Crumbs";
import { HubiHero, HubiLinkki, HubiOsio, HubiSuositukset, MuutPelit } from "@/components/tn20/hubi/Hubipohja";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import type { Suosituskortti } from "@/lib/kokoelmat/runko3/data";
import { haePorukalle, PORUKALLE_SIVU } from "@/lib/porukalle";

export const revalidate = 300;

const KUVAUS = "Valmiit visapaketit vastauksineen ja pitkät megavisat illanviettoon, juhliin ja työporukalle. Pelaa, heijasta ruudulle tai tulosta.";

export const metadata: Metadata = {
  title: "Porukalle – valmiit tietovisat yhdessä pelattaviksi | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: PORUKALLE_SIVU },
  ...jakoMeta({ title: "Porukalle", description: KUVAUS, url: PORUKALLE_SIVU, kuva: "/og/sivu/porukalle" }),
};

const SUOSITUKSET: Suosituskortti[] = [
  { avain: "kumpi", merkki: "Tietopelit", vari: "#e8a320", nimi: "Kumpi?", href: "/kumpi", kuva: "/20/kumpi/studio-800.webp" },
  { avain: "viikon-kuvavisa", merkki: "Kuva- ja äänivisat", vari: "#e8a320", nimi: "Viikon kuvavisa", href: "/kuvavisa/viikko", kuva: "/20/kuvavisat/hero-800.webp" },
];

export default async function PorukalleSivu() {
  const { karki, osiot, muotoja, peleja } = await haePorukalle(helsinginPaiva().iso);
  return (
    <main id="main" className="hb">
      <JsonLd data={peliLd({ name: "Porukalle", url: PORUKALLE_SIVU, description: KUVAUS })} />
      <Crumbs items={[{ label: "Porukalle" }]} />
      <HubiHero
        nimi="Porukalle" koukku="Valmiit visat illanviettoon, juhliin ja työporukalle"
        teksti="Kuka pöydässä muistaa eniten, ja kuka vain väittää muistavansa? Jakakaa joukkueet, lukekaa kysymykset ääneen ja ottakaa selvää. Oikeat vastaukset ovat valmiina."
        laajuus={`${muotoja} pelimuotoa · ${peleja} peliä`}
        kuva={{ src: "/20/porukalle/laura-ja-mikko-480.webp", srcSet: "/20/porukalle/laura-ja-mikko-480.webp 480w, /20/porukalle/laura-ja-mikko-1082.webp 1082w", leveys: 1082, korkeus: 770 }}
      />
      <div className="hb-sivu">
        {karki && (
          <HubiOsio id="ajankohtaista" otsikko={karki.nyt ? "Juuri nyt" : "Uusin visapaketti"} merkki={karki.nyt ? "Pinnalla nyt" : undefined} entry="porukalle:karki">
            <Pelipromo promo={karki.promo} />
          </HubiOsio>
        )}
        {osiot.map((o) => (
          <HubiOsio key={o.id} id={o.id} otsikko={o.otsikko} entry={`porukalle:${o.id}`}>
            <p className="hb-teksti hb-alateksti">{o.lause}</p>
            <div className="hb-lista" data-kaksi={o.promot.length === 2 ? "" : undefined} data-kolme={o.promot.length === 3 ? "" : undefined}>{o.promot.map((p) => <Pelipromo key={p.href} promo={p} />)}</div>
            <HubiLinkki href={o.kaikki.href}>{o.kaikki.teksti}</HubiLinkki>
          </HubiOsio>
        ))}
        <NainPelaat
          className="hb-osio" otsikko="Näin pelaatte porukalla" id="nain-pelaatte"
          kohdat={[
            { merkki: "1", otsikko: "Yksi laite riittää", teksti: "Lukekaa kysymykset ääneen tai heijastakaa ne ruudulle. Visapaketin voi myös tulostaa." },
            { merkki: "2", otsikko: "Jakakaa joukkueet", teksti: "Kahdesta neljään pelaajaa joukkueessa on sopiva määrä. Yksi pitää kirjaa pisteistä." },
            { merkki: "3", otsikko: "Ratkaiskaa tasapeli", teksti: "Avatkaa megavisa ja vastatkaa vuorotellen. Ensimmäinen virhe ratkaisee voittajan." },
          ]}
        />
      </div>
      <HubiSuositukset kortit={SUOSITUKSET} entry="porukalle:suosittelevat" />
      <div className="hb-sivu">
        <div className="hb-promopaikka"><AikamatkaNosto entry="porukalle:promo:aikamatka" /></div>
        <MuutPelit oma="porukalle" entry="porukalle:muut-pelit" />
      </div>
    </main>
  );
}
