// SÄÄNIEKKA-HUBI /saaniekka (CC-brief 14.12.2026; Heikki hyväksyi suunnitelman 14.12.). Pelihubien runko (HubHero,
// HubRivit): hero ja päivän peli, Päivän sää, Säävuosi (kun on), visaosiot (≥ 4 korttia), samat ehdotukset kuin tulossivulla
// (SaaEhdotukset), Eilen Suomessa. Näin pelaat on pelinäkymässä (Heikki 29.12.2026). Peli on osoitteessa /peli/saaniekka. Nimet lib/saaniekka/nimet.ts, osiot lib/saaniekka/hubi.ts.
import type { Metadata } from "next";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import HubHero from "@/components/tn20/korttirivi/HubHero";
import HubRivit from "@/components/tn20/korttirivi/KorttiRivi";
import PaivanAaripaat from "@/components/tn20/saaniekka/PaivanAaripaat";
import PaivanPelit, { HeroPeli, type HubinKierros } from "@/components/tn20/saaniekka/PaivanPelit";
import SaaEhdotukset from "@/components/tn20/saaniekka/SaaEhdotukset";
import { SaaLahteet } from "@/components/tn20/saaniekka/SaaOhjeet";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { saaniekkaKierrokset, saaniekkaPaiva, viimeisinPaiva } from "@/lib/saaniekka/data";
import { hetki } from "@/lib/saaniekka/hetki";
import { hubinVisaosiot, SAAVUOSI } from "@/lib/saaniekka/hubi";
import { PAIVAN_NIMI, SN_EILEN, SN_HUBI, SN_KOUKKU, SN_NIMI, SN_SIVU, VUORON_NIMI } from "@/lib/saaniekka/nimet";
import { helsinginPvm, lyhytPvm, SN_MAX, tunnus, uusinSlotti } from "@/lib/saaniekka/saa";
import "@/components/tn20/saaniekka/hubi.css";

export const dynamic = "force-dynamic";

const INTRO = "Arvaa, missä tänään paukkui pakkanen, satoi eniten lunta tai puhalsi kovimmin. Uusi kierros joka aamu ja ilta.";
/* Kesällä ei lunta eikä pakkasta (touko–syyskuu). */
const KESAINTRO = "Arvaa, missä tänään oli lämpimintä, satoi eniten tai puhalsi kovimmin. Uusi kierros joka aamu ja ilta.";
const KUVAUS = "Sääpelit ja säävisat: arvaa kartalta, missä Suomessa oli kylmintä, sateisinta tai tuulisinta, ja katso eilisen päivän ääripäät.";
const KELLO = { aamu: "klo 5.30", ilta: "klo 18.30" } as const;

export const metadata: Metadata = {
  title: { absolute: `${SN_NIMI} – sääpelit ja säävisat | Tietoniekka` },
  description: KUVAUS,
  alternates: { canonical: SN_HUBI },
  ...jakoMeta({ title: `${SN_NIMI} – sääpelit ja säävisat`, description: KUVAUS, url: SN_HUBI, kuva: "/og/sivu/saaniekka" }),
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SaaniekkaHubi({ searchParams }: Props) {
  const ms = hetki((await searchParams).nyt), tanaan = helsinginPvm(ms);
  const [kierrokset, viimeisin, osiot] = await Promise.all([saaniekkaKierrokset(ms), viimeisinPaiva(ms), hubinVisaosiot()]);
  const eilen = await saaniekkaPaiva(viimeisin, viimeisin);
  const [uusin] = kierrokset;
  const rivit: HubinKierros[] = kierrokset
    .map((k, i) => ({ tunnus: tunnus(k), nimi: VUORON_NIMI[k.slotti], pvm: lyhytPvm(k.pvm), href: i ? `${SN_SIVU}?vuoro=${k.slotti}` : SN_SIVU, alkaa: KELLO[k.slotti] }));
  /* Aamulla illan kierros odottaa vuoroaan. */
  if (uusin?.slotti === "aamu" && uusin.pvm === tanaan) rivit.push({ tunnus: `${tanaan}-ilta`, nimi: VUORON_NIMI.ilta, pvm: lyhytPvm(tanaan), href: null, alkaa: KELLO.ilta });
  rivit.sort((a, b) => a.tunnus.localeCompare(b.tunnus)); /* aamu ennen iltaa */
  const seuraava = uusinSlotti(ms) === "aamu" ? KELLO.ilta : uusin?.pvm === tanaan ? `huomenna ${KELLO.aamu}` : KELLO.aamu;
  const kk = Number(tanaan.slice(5, 7));

  return (
    <PeliKehys iho="tumma">
      <JsonLd data={peliLd({ name: SN_NIMI, url: SN_HUBI, description: KUVAUS })} />
      <Crumbs items={[{ label: SN_NIMI }]} />
      <main className="sh-hubi">
        <div className="hub">
          <HubHero
            kuva={{
              src: "/20/saaniekka/hero.webp", srcSet: "/20/saaniekka/hero-800.webp 800w, /20/saaniekka/hero.webp 1600w",
              alt: "Suomen kartta, jossa kolme paikkaa odottaa arvausta", width: 1600, height: 900,
            }}
            nimi={SN_NIMI}
            korostus={SN_KOUKKU}
            intro={kk >= 5 && kk <= 9 ? KESAINTRO : INTRO}
            cta={uusin ? <HeroPeli kierros={rivit.find((r) => r.tunnus === tunnus(uusin))!} seuraava={seuraava} max={SN_MAX} /> : undefined}
          />

          {rivit.length > 0 && (
            <section className="hub-osio" aria-labelledby="sh-paivan">
              <h2 className="hub-h2" id="sh-paivan">Päivän sää</h2>
              <PaivanPelit kierrokset={rivit} max={SN_MAX} />
            </section>
          )}

          {SAAVUOSI && <HubRivit kortit={[SAAVUOSI]} nimi="Säävuosi" />}

          {osiot.map((o) => (
            <section key={o.id} className="hub-osio" aria-labelledby={`sh-${o.id}`}>
              <h2 className="hub-h2" id={`sh-${o.id}`}>{o.otsikko}</h2>
              <HubRivit kortit={o.kortit} nimi={o.otsikko} eager={0} />
            </section>
          ))}

        </div>
        <SaaEhdotukset mitta="saaniekka-hubi" />
        <div className="hub sh-loppu">
          {eilen && (
            <section className="hub-osio sh-eilen" aria-labelledby="sh-eilen">
              <h2 className="hub-h2" id="sh-eilen">{PAIVAN_NIMI} {lyhytPvm(eilen.pvm)}</h2>
              <PaivanAaripaat rivit={eilen.rivit.slice(0, 6)} />
              <div className="sh-osio-linkit">
                <a href={SN_EILEN}>Katso koko päivä kartalla</a>
                {uusin && <a href={SN_SIVU} data-tn-entry="saaniekka:eilen-hubi">Arvaatko tämän päivän?</a>}
              </div>
            </section>
          )}
          <SaaLahteet />
        </div>
      </main>
    </PeliKehys>
  );
}
