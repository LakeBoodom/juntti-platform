// KUVA- JA ÄÄNIVISAT -HUBI /peli/kuva-ja-aanivisat (pelimuotojen vaihe 6a, 1.1.2027): perhehubi yhteisellä pohjalla
// (components/tn20/hubi/Hubipohja.tsx). Viikon kuvavisa herossa, kärjessä ajankohtainen aihe, sitten Kuvavisat ja Äänivisa.
// Aiheet: lib/kuvaAani.ts. Sivu tulee välimuistista, viikon visan tulos luetaan selaimessa.
import type { Metadata } from "next";
import Crumbs from "@/components/tn20/Crumbs";
import { HubiAiheet, HubiHero, HubiLinkki, HubiOsio, HubiSuositukset, HubiTupla, MuutPelit } from "@/components/tn20/hubi/Hubipohja";
import KuvaAaniHub from "@/components/tn20/hubi/KuvaAaniHub";
import { Vaakakortti } from "@/components/tn20/hubi/Muotokortti";
import Muotolaatta, { type LaattaAvain } from "@/components/tn20/hubi/Muotolaatta";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import type { Suosituskortti } from "@/lib/kokoelmat/runko3/data";
import { haeKuvaAani, KUVA_AANI_SIVU, KUVAVISAT_SIVU } from "@/lib/kuvaAani";
import { getViikkovisa, kuvavisanKansi } from "@/lib/kuvavisat2026";
import { kuvavisaPromo } from "@/lib/promo/data";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";
import { teema, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import { viikkoInfo } from "@/lib/viikkovisa";

export const revalidate = 300;

const KUVAUS = "Tunnista lippu, lintu tai maalaus kuvasta ja lintu laulusta. Uusi viikon kuvavisa ja uudet äänet joka maanantai.";

export const metadata: Metadata = {
  title: "Kuva- ja äänivisat – tunnista kuvasta tai äänestä | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: KUVA_AANI_SIVU },
  ...jakoMeta({ title: "Kuva- ja äänivisat", description: KUVAUS, url: KUVA_AANI_SIVU, kuva: "/og/sivu/kuva-ja-aanivisat" }),
};

const SUOSITUKSET: Suosituskortti[] = [
  { avain: "mika-maa", merkki: "Karttapelit", vari: "#e8a320", nimi: "Mikä maa?", href: "/peli/mika-maa", kuva: "/20/mika-maa/tunnus.webp" },
  { avain: "kumpi", merkki: "Tietopelit", vari: "#e8a320", nimi: "Kumpi?", href: "/kumpi", kuva: "/20/kumpi/studio-800.webp" },
];

/** Viikon visa ja neljä kuvaa, jotka eivät ole siinä mukana. */
async function haeViikko() {
  const vv = await getViikkovisa();
  if (!vv) return null;
  const idt = new Set(vv.kuvaIdt);
  const kuvat = await Promise.all(["rakennukset", "liput", "vaakunat", "linnut"].map((t) => kuvavisanKansi(t, idt)));
  return { info: viikkoInfo(vv.vuosi, vv.viikko), kuvia: vv.kuvaIdt.length, kuvat: kuvat.flatMap((k) => (k ? [{ src: k.src, sovitus: k.sovitus }] : [])) };
}

const Muoto = ({ muoto, promo, children }: { muoto: LaattaAvain; promo: PelipromoData; children?: React.ReactNode }) => (
  <div className="hb-muoto">
    <Pelipromo promo={promo} />
    <Vaakakortti muoto={muoto} nimi={promo.nimi} lause={promo.lause} aihe={promo.tagi ?? promo.nimi} href={promo.href} />
    {children}
  </div>
);

export default async function KuvaAaniSivu() {
  const { iso } = helsinginPaiva();
  const [{ karki, kuvavisa, aiheet }, viikko] = await Promise.all([haeKuvaAani(iso), haeViikko()]);
  const kokoelma = kokoelmaKortti(karki.kokoelma);
  const tupla = teema("luonto");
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
      </div>
      <HubiSuositukset kortit={SUOSITUKSET} entry="kuva-aani:suosittelevat" />
      {tupla && <HubiTupla aihe={tupla.nimi} href={`${TUPLA_SIVU}/${tupla.slug}`} entry="kuva-aani:promo:tupla" />}
      <div className="hb-sivu">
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
        <MuutPelit oma="kuva-ja-aanivisat" entry="kuva-aani:muut-pelit" />
      </div>
    </main>
  );
}
