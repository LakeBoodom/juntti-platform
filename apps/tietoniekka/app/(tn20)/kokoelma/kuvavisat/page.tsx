// KUVAVISAT — luettelosivu /kokoelma/kuvavisat (pelimuotojen vaihe 6, 1.1.2027): sama pohja kuin Kumpi?- ja Järjestä-luetteloissa
// (components/tn20/luettelo/). Yläosassa Viikon kuvavisa (pelattuna tulos ja seuraava kuvavisa auki), aiheet kolmessa ryhmässä, liput
// maanosittain ja vaikeustasot nappeina. Osoite säilyi. Staattinen segmentti ohittaa [collection]-reitin. Tiedot: lib/kuvavisat2026.ts.
import type { Metadata } from "next";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { RiviLinkki } from "@/components/tn20/korttirivi/KorttiRivi";
import Luettelo, { Nappiryhma, avoin } from "@/components/tn20/luettelo/Luettelo";
import Ylapeli from "@/components/tn20/luettelo/Ylapeli";
import { helsinginPaiva } from "@/lib/aika";
import { avaaRyhma, type HubiAihe } from "@/lib/luettelo/hubi";
import { muisti } from "@/lib/seuraavapeli/data";
import { kuvaEhdokas } from "@/lib/seuraavapeli/kysymyspelit";
import { AANI_RYHMAT, aanivisaHref } from "@/lib/aanivisat";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import { KUVAVISAT } from "@/lib/kokoelmat/kuvavisat";
import { KEVYET_ESIKATSELUT, esikatselukopio, getKuvavisatHub, getViikkovisa } from "@/lib/kuvavisat2026";
import { pelinKoti } from "@/lib/peliperheet";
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

/** Kategoriat ryhmittäin. Uusi kategoria, jota ei ole tässä, tulee viimeiseen ryhmään. */
const RYHMAT: { id: string; otsikko: string; tyypit: string[] }[] = [
  { id: "luonto", otsikko: "Luonto", tyypit: ["linnut", "elaimet", "kasvit"] },
  { id: "liput-ja-vaakunat", otsikko: "Liput ja vaakunat", tyypit: ["liput", "vaakunat"] },
  { id: "taide", otsikko: "Taide, rakennukset ja henkilöt", tyypit: ["maalaukset", "rakennukset", "henkilot"] },
];

export default async function KuvavisatLanding() {
  const { iso } = helsinginPaiva(), h = { iso, leima: iso.replaceAll("-", "") }, m = muisti(h);
  const [hub, vv] = await Promise.all([getKuvavisatHub(), getViikkovisa()]);
  /* Viikkotiedot palvelimella (viikkoInfo), ei selaimen kellosta. */
  const info = vv ? viikkoInfo(vv.vuosi, vv.viikko) : null;
  const ehdokkaat = await Promise.all(hub.kategoriat.map((k) => m(`hubi:kuvavisa:${k.meta.type}`, () => kuvaEhdokas(k.meta.type, null, h))));
  const aiheet = hub.kategoriat.map(({ meta }, i): HubiAihe => {
    const e = ehdokkaat[i], src = KEVYET_ESIKATSELUT.has(meta.type) ? esikatselukopio(meta.type, 0) : null;
    return {
      avain: meta.type, nimi: meta.otsikko, href: `/kuvavisa/${meta.type}`, ehdokas: e, kysymys: e && "kysymys" in e.tehtava ? e.tehtava.kysymys : null,
      kuva: src ? { src, ...(meta.sovitus === "contain" ? { koko: true as const } : { pos: meta.kuvaKohdistus }) } : null,
    };
  });
  const viimeinen = RYHMAT.length - 1, tunnetut = RYHMAT.flatMap((r) => r.tyypit);
  const ryhmat = RYHMAT.flatMap((r, i) => {
    const omat = aiheet.filter((a) => r.tyypit.includes(a.avain) || (i === viimeinen && !tunnetut.includes(a.avain)));
    return omat.length ? [avaaRyhma(r.id, r.otsikko, omat, iso, [], i)] : [];
  });
  const variaatiot = (alku: string) => hub.kategoriat.flatMap((k) => k.variaatiot.filter((v) => v.key.startsWith(alku))).map((v) => ({ nimi: v.label, href: v.href }));
  const tasot = hub.kategoriat.filter((k) => k.variaatiot.filter((v) => v.key.startsWith("taso-")).length >= TASOJA).flatMap((k) => k.variaatiot.filter((v) => v.key.startsWith("taso-"))).map((v) => ({ nimi: v.label, href: v.href }));

  return (
    <>
      <KokoelmaLd avain={KUVAVISAT.slug} nimi={KUVAVISAT.nimi} polku="/kokoelma/kuvavisat" />
      <Luettelo
        muoto="kuvavisat" peli="kuvavisa" savy="kuvavisa" koti={pelinKoti("kuvavisat")} nimi={KUVAVISAT.nimi} lupaus={LUPAUS}
        tietorivi={[`${aiheet.length} aihetta`, `${hub.kuviaYhteensa} kuvaa`]}
        yla={vv && info && (
          <Ylapeli jakso="viikko" tunnus={info.avain} peli="kuvavisa" savy="kuvavisa" entry="kuvavisat:auki" varat={ryhmat.flatMap((r) => r.kortit).flatMap(avoin)} href="/kuvavisa/viikko" sana="Tällä viikolla" nimi="Viikon kuvavisa">
            <div className="sk-rivi sk-rivi--hub" data-tn-entry="kuvavisat:viikko"><div className="sk-li"><RiviLinkki eager k={{ href: "/kuvavisa/viikko", kuva: "/20/rivi/kuvavisa-viikko.webp", kuvaton: "Viikkovisa", merkki: `Viikko ${info.viikko}`, nimi: "Viikon kuvavisa", rivi: `${vv.kuvaIdt.length} kuvaa kaikista aiheista · ${info.jaljellaTeksti.replaceAll(" ", "\u00a0")}` }} /></div></div>
          </Ylapeli>
        )}
        ryhmat={ryhmat}
        muut={{ id: "aanivisat", otsikko: "Äänivisat", linkit: AANI_RYHMAT.map((r) => ({ nimi: r.otsikko, href: aanivisaHref(r) })) }}
        ohjeet={[
          { merkki: "4", otsikko: "Neljä vaihtoehtoa", teksti: "Katso kuvaa ja valitse oikea. Oljenkorsi poistaa kaksi väärää vaihtoehtoa." },
          { merkki: { kuvake: "ketju" }, otsikko: "Putki kasvattaa pisteitä", teksti: "Peräkkäiset oikeat vastaukset tuovat lisäpisteitä. Väärä vastaus katkaisee putken." },
          { merkki: "1", otsikko: "Viikon kuvavisa", teksti: "Samat kuvat kaikille ja yksi yritys viikossa. Uusi visa alkaa maanantaina." },
        ]}
        tausta={<div className="lu-teksti"><p>{TAUSTA}</p></div>}
      >
        <Nappiryhma id="maanosat" otsikko="Liput maanosittain" entry="kuvavisat:maanosat" napit={variaatiot("maanosa-")} />
        <Nappiryhma id="tasot" otsikko="Valitse vaikeustaso" entry="kuvavisat:tasot" napit={tasot} />
      </Luettelo>
    </>
  );
}
