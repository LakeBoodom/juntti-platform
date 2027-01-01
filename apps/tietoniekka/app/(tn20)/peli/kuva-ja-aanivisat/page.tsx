// KUVA- JA ÄÄNIVISAT -HUBI /peli/kuva-ja-aanivisat (pelimuotojen vaihe 6a, 1.1.2027): perhehubi yhteisellä pohjalla
// (components/tn20/hubi/Hubipohja.tsx). Viikon kuvavisa herossa, kärjessä ajankohtainen aihe, sitten Kuvavisat ja Äänivisa.
// Aiheet: lib/kuvaAani.ts. Sivu tulee välimuistista, viikon visan tulos luetaan selaimessa.
import type { Metadata } from "next";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import Crumbs from "@/components/tn20/Crumbs";
import HubinKokoelma from "@/components/tn20/hubi/HubinKokoelma";
import { HubiAiheet, HubiHero, HubiLinkki, HubiOsio, MuutPelit } from "@/components/tn20/hubi/Hubipohja";
import KuvaAaniHub from "@/components/tn20/hubi/KuvaAaniHub";
import { Vaakakortti } from "@/components/tn20/hubi/Muotokortti";
import Muotolaatta, { type LaattaAvain } from "@/components/tn20/hubi/Muotolaatta";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { haeKuvaAani, haeViikko, KUVA_AANI_SIVU, KUVAVISAT_SIVU } from "@/lib/kuvaAani";
import { kuvavisaPromo } from "@/lib/promo/data";
import { bannerinPaiva, type BannerinParametrit } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

export const revalidate = 300;

const KUVAUS = "Tunnista lippu, lintu tai maalaus kuvasta ja lintu laulusta. Uusi viikon kuvavisa ja uudet äänet joka maanantai.";

export const metadata: Metadata = {
  title: "Kuva- ja äänivisat – tunnista kuvasta tai äänestä | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: KUVA_AANI_SIVU },
  ...jakoMeta({ title: "Kuva- ja äänivisat", description: KUVAUS, url: KUVA_AANI_SIVU, kuva: "/og/sivu/kuva-ja-aanivisat" }),
};

const Muoto = ({ muoto, promo, children }: { muoto: LaattaAvain; promo: PelipromoData; children?: React.ReactNode }) => (
  <div className="hb-muoto">
    <Pelipromo promo={promo} />
    <Vaakakortti muoto={muoto} nimi={promo.nimi} lause={promo.lause} aihe={promo.tagi ?? promo.nimi} href={promo.href} />
    {children}
  </div>
);

/** Kokoelmabannerin ?kokoelma ja ?pvm luetaan vain esikatselussa; tuotannossa sivu pysyy välimuistissa. */
const ESIKATSELU = process.env.VERCEL_ENV !== "production";
type Props = { searchParams: Promise<BannerinParametrit> };

export default async function KuvaAaniSivu({ searchParams }: Props) {
  const parametrit = ESIKATSELU ? await searchParams : undefined;
  const { iso } = helsinginPaiva();
  const [{ karki, kuvavisa, aiheet }, viikko] = await Promise.all([haeKuvaAani(iso), haeViikko()]);
  const kokoelma = kokoelmaKortti(karki.kokoelma);
  const ohita = parametrit?.pvm ? (await haeKuvaAani(bannerinPaiva(parametrit))).karki.kokoelma : karki.kokoelma;
  return (
    <main id="main" className="hb">
      <JsonLd data={peliLd({ name: "Kuva- ja äänivisat", url: KUVA_AANI_SIVU, description: KUVAUS })} />
      <Crumbs items={[{ label: "Kuva- ja äänivisat" }]} />
      <HubiHero
        nimi="Kuva- ja äänivisat" koukku="Kuinka tarkat silmät ja korvat sinulla on?"
        teksti="Minkä maan lippu liehuu kuvassa? Kenen siveltimestä maalaus on? Entä mikä lintu laulaa, kun saat vain kuunnella? Katso tarkkaan, kuuntele uudelleen ja luota ensivaikutelmaan."
        paivan={viikko && <KuvaAaniHub paiva={iso} viikko={viikko.info.avain} tilaTeksti={`Viikko ${viikko.info.viikko} · ${viikko.info.jaljellaTeksti}`} kuvia={viikko.kuvia} kuvat={viikko.kuvat} />}
        laatat={<><Muotolaatta muoto="kuvavisat" /><Muotolaatta muoto="aanivisa" /></>}
      />
      <div className="hb-sivu">
        <HubiOsio id="ajankohtaista" otsikko={karki.otsikko} merkki={karki.nyt ? "Pinnalla nyt" : "Uusimmat"} entry="kuva-aani:karki">
          <div className={karki.promot.length === 2 ? "hb-selaus hb-kaksi" : "hb-selaus"} data-kolme={karki.promot.length === 3 ? "" : undefined}>{karki.promot.map((p) => <Pelipromo key={p.avain} promo={p} />)}</div>
          {kokoelma && <HubiLinkki href={kokoelma.href}>Koko {kokoelma.nimi} -kokoelma</HubiLinkki>}
        </HubiOsio>
        <HubiOsio id="pelimuodot" otsikko="Pelimuodot" entry="kuva-aani:pelimuodot">
          <div className="hb-muodot" data-kaksi="">
            <Muoto muoto="kuvavisat" promo={kuvavisa}>
              <HubiAiheet nimi="Kuvavisa: muita aiheita" aiheet={aiheet} />
              <HubiLinkki href={KUVAVISAT_SIVU}>Kaikki kuvavisat</HubiLinkki>
            </Muoto>
            <Muoto muoto="aanivisa" promo={kuvavisaPromo("aanivisa-linnut")} />
          </div>
        </HubiOsio>
        <HubinKokoelma hubi="kuva-ja-aanivisat" entry="kuva-aani" ohita={ohita} parametrit={parametrit} />
        <MuutPelit oma="kuva-ja-aanivisat" entry="kuva-aani:muut-pelit" />
        <div className="hb-promopaikka"><AikamatkaNosto entry="kuva-aani:promo:aikamatka" /></div>
        <HubOhjeet
          className="hb-ohjeet"
          kohdat={[
            { otsikko: "Näin pelaat", sisalto: (
              <ul>
                <li><b>Kuvavisa.</b> Katso kuvaa ja valitse neljästä vaihtoehdosta. Oljenkorsi poistaa kaksi väärää.</li>
                <li><b>Viikon kuvavisa.</b> Samat kuvat kaikille, yksi yritys viikossa. Uusi visa alkaa maanantaina.</li>
                <li><b>Äänivisa.</b> Kuuntele ääni niin monta kertaa kuin haluat ja valitse, kenelle se kuuluu.</li>
              </ul>
            ) },
            { otsikko: "Lähteet ja rajaukset", sisalto: <p>Kuvien ja äänitteiden tekijät, lisenssit ja lähteet ovat sivulla <a href="/kuvien-lahteet">Kuvien lähteet</a>.</p> },
          ]}
        />
      </div>
    </main>
  );
}
