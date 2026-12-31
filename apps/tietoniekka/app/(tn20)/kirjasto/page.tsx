// PROMOKIRJASTO /kirjasto (Heikki 25.12.2026): jokainen peli jokaisessa hyväksytyssä koossa nimellä, leveydellä ja sallituilla
// paikoilla. Kortit ovat samat komponentit kuin tuotannossa, joten kirjasto ei voi erota sivuista. Sisäinen sivu: ei linkkejä,
// noindex, ei sivukartassa. Leveydet ja paikat: lib/promokirjasto.json (sama tiedosto on scripts/kokoelma-tietokone.cjs:n
// raja-arvona). Tallennus yhdeksi tiedostoksi: scripts/kirjasto-tiedostoksi.cjs.
// Leveä, vaakakortti ja pelirivin kortti ovat sama pelipromo (components/tn20/promo, 27.12.2026) kolmessa leveydessä.
// Uusi koko tulee ensin tänne ja Heikin hyväksyttäväksi.
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import "@/app/(tn20)/etusivu-v5.css";
import "@/app/(tn20)/peli/alypelit/alypelit.css";
import "./kirjasto.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import KelikameraNosto from "@/components/tn20/etusivu5/KelikameraNosto";
import KerrostaloKortti from "@/components/tn20/etusivu5/KerrostaloKortti";
import SaaniekkaKortti from "@/components/tn20/etusivu5/SaaniekkaKortti";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { LeveaPromo } from "@/components/tn20/runko3/Kaista";
import { Promokortti } from "@/components/tn20/runko3/Mainospaikka";
import TuplaPromo from "@/components/tn20/runko3/TuplaPromo";
import { helsinginPaiva } from "@/lib/aika";
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { vapaaTehtava } from "@/lib/alypelit/paiva";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat } from "@/lib/kokoelmat/runko3/promot";
import { kaksiTotta } from "@/lib/luontopelit";
import { haastePromo, karttapeliPromo, kuvavisaPromo, megavisaPromo, omaPromo, omaSeuraPromo, riviPromo, sanaetsivaPromo, sudokuPromo, tahtiPromot, visapakettiPromo, yhdistaPromo, yhdistaYleinenPromo, type Karttapeli, type KuvavisaAvain } from "@/lib/promo/data";
import kirjasto from "@/lib/promokirjasto.json";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { haeTahdet } from "@/lib/tahdet/data";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { jarjestaHaaste, kumpiHaaste } from "@/lib/visa2/data";

export const revalidate = 86400;
export const metadata: Metadata = { title: "Promokirjasto", robots: { index: false, follow: false } };

const LAHDE = "kirjasto";
const TEEMA = "maantieto";
/** Kumpi?-vaihtoehdon muodot: uusi peli, henkilö, pelipaita, tunnus ja tekstilaatta. */
const KUMPI_TEEMAT = ["musiikki", "politiikka", "liiga", "maailma", "elokuvat"];
/** Yhdistä: lyhyet, keskipitkät ja pitkät faktat. */
const YHDISTA_TEEMAT = ["musiikki", "jaakiekko", "luonto", "kulttuuri"];
const KARTTAPELIT: Karttapeli[] = ["rajanaapurit", "kuntaliitos", "junankuljettaja", "vaalipiiriketju"];
const KUVAVISAT: KuvavisaAvain[] = ["kuvavisat", "kuvavisa-linnut", "kuvavisa-elaimet", "kuvavisa-kasvit", "kuvavisa-maalaukset", "kuvavisa-rakennukset", "kuvavisa-liput", "kuvavisa-vaakunat", "aanivisa-linnut"];

type Koko = keyof typeof kirjasto.koot;

function Ryhma({ koko, children }: { koko: Koko; children: ReactNode }) {
  const k = kirjasto.koot[koko];
  return (
    <section className="kirjasto-ryhma" data-ryhma={koko}>
      <h2>{k.nimi[0].toUpperCase() + k.nimi.slice(1)}</h2>
      <p>{k.min === k.max ? `${k.min} px` : `${k.min}–${k.max} px`}. {k.paikat}.</p>
      <div className="kirjasto-kortit">{children}</div>
    </section>
  );
}
const Kortti = ({ peli, koko, children }: { peli: string; koko: Koko; children: ReactNode }) => (
  <figure><figcaption>{peli}, {kirjasto.koot[koko].nimi}</figcaption>{children}</figure>
);

export default async function Kirjasto() {
  const iso = helsinginPaiva().iso;
  const [saaniekka, kelikamera, mega, rivi, tahdet, yhdista, haasteet] = await Promise.all([
    saaniekkaNosto().catch(() => null), kelikameraNosto(iso, false, true).catch(() => null), haeMegavisa("suomen-kaupungit-mega", iso),
    vapaaTehtava("rakenna-rivi", { aihe: "muistojen-suomi", siemen: iso, iso }).catch(() => null), haeTahdet(),
    Promise.all([yhdistaYleinenPromo(iso), ...YHDISTA_TEEMAT.map((t) => yhdistaPromo(t, iso))]),
    Promise.all([...KUMPI_TEEMAT.map((t) => kumpiHaaste(t, iso)), jarjestaHaaste("tunturit-korkeus", "", iso), kaksiTotta(paivaIndeksi(iso))].map(async (h) => { const k = await h.catch(() => null); return k && haastePromo(k); })),
  ]);
  const elavat = { saaniekka, kelikamera };
  const omat = sopivat({ promot: ["saaniekka", "kerrostalokyttaaja", "tupla", "mika-maa", "kelikamera", "aikamatka"], tuplaPromo: TEEMA, pelit: { otsikko: "" } });
  const promot = [
    ...haasteet, ...yhdista, ...(await Promise.all(omat.map((p) => omaPromo(p, elavat, iso)))), omaSeuraPromo(iso),
    mega && megavisaPromo(mega), visapakettiPromo("Joulun visapaketti", "/visapaketti/joulu"), ...KARTTAPELIT.map(karttapeliPromo),
    ...KUVAVISAT.map(kuvavisaPromo), rivi && riviPromo(rivi, "nostalgia"), sanaetsivaPromo(), ...(tahdet ? tahtiPromot(tahdet, iso) : []),
  ].flatMap((p) => p ?? []);
  const tupla = omat.find((p) => p.avain === "tupla");
  const pelipromot = (koko: Koko, pois: string[] = []) => promot.filter((p) => !pois.includes(p.avain)).map((p) => <Kortti key={`${p.avain}:${p.href}`} peli={p.tagi ? `${p.nimi} · ${p.tagi}` : p.nimi} koko={koko}><Pelipromo promo={p} entry={LAHDE} /></Kortti>);
  /** Päivän pelin kortti kolmessa tilassa: pelaamatta, kesken ja tehty. */
  const sudokut = (koko: Koko) => ([["", undefined], [", kesken", "kesken"], [", tehty", "tehty"]] as const).map(([n, tila]) => <Kortti key={`sudoku${n}`} peli={`${KAHVISUDOKU.nimi}${n}`} koko={koko}><Pelipromo promo={sudokuPromo()} tila={tila} entry={LAHDE} /></Kortti>);
  const leveat = omat.filter((p) => kirjasto.pelit.levea.includes(p.avain) && (p.avain !== "saaniekka" || saaniekka));
  return (
    <main className="kr3 kirjasto">
      <h1>Promokirjasto</h1>
      <p className="kirjasto-kapea">Avaa kirjasto tietokoneella: kortit ovat oikeissa mitoissaan vain siellä.</p>
      <Ryhma koko="levea">
        {leveat.map((p) => <Kortti key={p.avain} peli={p.nimi} koko="levea"><LeveaPromo promo={p} elavat={elavat} iso={iso} entry={LAHDE} /></Kortti>)}
        {pelipromot("levea", leveat.map((p) => p.avain))}
        {sudokut("levea")}
      </Ryhma>
      <Ryhma koko="vaaka">{pelipromot("vaaka")}{sudokut("vaaka")}</Ryhma>
      <Ryhma koko="pelirivi">
        {pelipromot("pelirivi")}
        {(["kesken", "tehty"] as const).map((tila) => <Kortti key={tila} peli={`${sanaetsivaPromo().nimi}, ${tila}`} koko="pelirivi"><Pelipromo promo={sanaetsivaPromo()} tila={tila} entry={LAHDE} /></Kortti>)}
        {sudokut("pelirivi")}
      </Ryhma>
      <Ryhma koko="tiivis">
        {saaniekka && <Kortti peli="Aamun Sääniekka" koko="tiivis"><SaaniekkaKortti {...saaniekka} entry={LAHDE} muoto="tiivis" /></Kortti>}
        {kelikamera && <Kortti peli="Kelikamera" koko="tiivis"><KelikameraNosto {...kelikamera} entry={LAHDE} muoto="tiivis" /></Kortti>}
      </Ryhma>
      <Ryhma koko="etusivu-alypeli"><Kortti peli="Kerrostalokyttääjä" koko="etusivu-alypeli"><div className="tn-es"><KerrostaloKortti iso={iso} heti /></div></Kortti></Ryhma>
      {tupla && <Ryhma koko="kapea"><Kortti peli={tupla.nimi} koko="kapea"><TuplaPromo aihe={tupla.lause} href={tupla.href} muoto="kapea" /></Kortti></Ryhma>}
      <Ryhma koko="mainos">{omat.map((p) => <Kortti key={p.avain} peli={p.nimi} koko="mainos"><div className="kirjasto-mainos"><Promokortti promo={p} elavat={elavat} entry={LAHDE} /></div></Kortti>)}
        {promot.filter((p) => p.kuva.laji === "kumpi15" || p.kuva.laji === "yhdista").map((p) => <Kortti key={p.href} peli={p.tagi ? `${p.nimi} · ${p.tagi}` : p.nimi} koko="mainos"><Pelipromo promo={p} entry={LAHDE} muoto="mainos" /></Kortti>)}
      </Ryhma>
    </main>
  );
}
