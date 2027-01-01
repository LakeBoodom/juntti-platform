// KUVAVISAT — luettelosivu /kokoelma/kuvavisat (pelimuotojen vaihe 6, 1.1.2027): sama pohja kuin Kumpi?- ja Järjestä-luetteloissa
// (components/tn20/luettelo/). Viikon kuvavisa päivän pelin paikalla, aiheet kortteina, liput maanosittain ja vaikeustasot avattavina
// kortteina. Osoite säilyi. Staattinen segmentti ohittaa [collection]-reitin. Tiedot: lib/kuvavisat2026.ts.
import type { Metadata } from "next";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { RiviLinkki } from "@/components/tn20/korttirivi/KorttiRivi";
import AiheKortti, { AiheKortinSisalto } from "@/components/tn20/luettelo/AiheKortti";
import { LuetteloPohja, Ryhma } from "@/components/tn20/luettelo/Luettelo";
import { KUVAVISAN_VIIVAT, MAAPALLO } from "@/lib/kuvaAani";
import { AANI_RYHMAT, aanivisaHref } from "@/lib/aanivisat";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import { KUVAVISAT } from "@/lib/kokoelmat/kuvavisat";
import { getKuvavisatHub, getViikkovisa } from "@/lib/kuvavisat2026";
import { pelinKoti } from "@/lib/peliperheet";
import { katko } from "@/lib/tavuta";
import { viikkoInfo } from "@/lib/viikkovisa";

const LUPAUS = "Yksi kuva, neljä vaihtoehtoa. Tunnistatko oikean?";
const TAUSTA = "Kuvavisoissa vastaus on silmiesi edessä, mutta vaihtoehdot näyttävät hämmentävän samalta. Aiheina ovat maailman liput, Suomen vaakunat ja linnut, eläimet, maalaukset, rakennukset ja kasvit.";
/** Tasovalinta näytetään, kun aiheella on vähintään näin monta tasoa. */
const TASOJA = 2;

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("kuvavisat");
  const title = pc?.seo_title ?? "Kuvavisat — tietovisat";
  const description =
    pc?.seo_description ??
    "Tunnista liput, vaakunat, linnut, eläimet, maalaukset, rakennukset ja kasvit. Valitse kategoria ja sinulle sopiva vaikeustaso.";
  const canonical = `${SITE_URL}/kokoelma/kuvavisat`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/kuvavisat" }) };
}

export default async function KuvavisatLanding() {
  const [hub, vv] = await Promise.all([getKuvavisatHub(), getViikkovisa()]);
  /* Viikkotiedot palvelimella (viikkoInfo), ei selaimen kellosta. */
  const info = vv ? viikkoInfo(vv.vuosi, vv.viikko) : null;
  const kortit = hub.kategoriat.map((k) => ({
    tyyppi: k.meta.type, nimi: k.meta.otsikko, kuva: { viiva: KUVAVISAN_VIIVAT[k.meta.type] ?? MAAPALLO },
    tasot: k.variaatiot.filter((v) => v.key.startsWith("taso-")), maanosat: k.variaatiot.filter((v) => v.key.startsWith("maanosa-")),
  }));
  const maanosat = kortit.flatMap((k) => k.maanosat);
  const tasot = kortit.filter((k) => k.tasot.length >= TASOJA);

  return (
    <>
      <KokoelmaLd avain={KUVAVISAT.slug} nimi={KUVAVISAT.nimi} polku="/kokoelma/kuvavisat" />
      <LuetteloPohja
        muoto="kuvavisat" koti={pelinKoti("kuvavisat")} nimi={KUVAVISAT.nimi} lupaus={LUPAUS}
        paivan={vv && info && <RiviLinkki eager k={{ href: "/kuvavisa/viikko", kuva: "/20/rivi/kuvavisa-viikko.webp", kuvaton: "Viikkovisa", merkki: `Viikko ${info.viikko}`, nimi: "Viikon kuvavisa", rivi: `${vv.kuvaIdt.length} kuvaa kaikista aiheista · ${info.jaljellaTeksti.replaceAll(" ", "\u00a0")}` }} />}
        muut={{ id: "aanivisat", otsikko: "Äänivisat", linkit: AANI_RYHMAT.map((r) => ({ nimi: r.otsikko, href: aanivisaHref(r) })) }}
        ohjeet={[
          { merkki: "4", otsikko: "Neljä vaihtoehtoa", teksti: "Katso kuvaa ja valitse oikea. Oljenkorsi poistaa kaksi väärää vaihtoehtoa." },
          { merkki: { kuvake: "ketju" }, otsikko: "Putki kasvattaa pisteitä", teksti: "Peräkkäiset oikeat vastaukset tuovat lisäpisteitä. Väärä vastaus katkaisee putken." },
          { merkki: "1", otsikko: "Viikon kuvavisa", teksti: "Samat kuvat kaikille ja yksi yritys viikossa. Uusi visa alkaa maanantaina." },
        ]}
        tausta={<div className="lu-teksti"><p>{TAUSTA}</p></div>}
      >
        <Ryhma id="aiheet" otsikko="Kaikki aiheet" entry="kuvavisat:aiheet" n={kortit.length}>
          {kortit.map((k) => <li key={k.tyyppi}><AiheKortti href={`/kuvavisa/${k.tyyppi}`} nimi={katko(k.nimi, false, 13)} kuva={k.kuva} /></li>)}
        </Ryhma>
        {maanosat.length > 0 && (
          <Ryhma id="maanosat" otsikko="Liput maanosittain" entry="kuvavisat:maanosat" n={maanosat.length}>
            {maanosat.map((v) => <li key={v.key}><AiheKortti href={v.href} nimi={katko(v.label, false, 13)} kuva={{ viiva: MAAPALLO }} /></li>)}
          </Ryhma>
        )}
        {tasot.length > 0 && (
          <Ryhma id="tasot" otsikko="Valitse vaikeustaso" entry="kuvavisat:tasot" n={tasot.length}>
            {tasot.map((k) => (
              <li key={k.tyyppi}>
                <details className="lu-avattava">
                  <summary className="ak"><AiheKortinSisalto nimi={katko(k.nimi, false, 13)} kuva={k.kuva} /><span className="lu-avaa" aria-hidden="true" /></summary>
                  <ul className="lu-kortit">{k.tasot.map((v) => <li key={v.key}><AiheKortti href={v.href} nimi={katko(v.label, false, 13)} kuva={k.kuva} /></li>)}</ul>
                </details>
              </li>
            ))}
          </Ryhma>
        )}
      </LuetteloPohja>
    </>
  );
}
