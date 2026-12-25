// PROMOKIRJASTO /kirjasto (Heikki 25.12.2026): jokainen peli jokaisessa hyväksytyssä koossa nimellä, leveydellä ja sallituilla
// paikoilla. Kortit ovat samat komponentit kuin tuotannossa, joten kirjasto ei voi erota sivuista. Sisäinen sivu: ei linkkejä,
// noindex, ei sivukartassa. Leveydet ja paikat: lib/promokirjasto.json (sama tiedosto on scripts/kokoelma-tietokone.cjs:n
// raja-arvona). Tallennus yhdeksi tiedostoksi: scripts/kirjasto-tiedostoksi.cjs.
// Uusi koko tulee ensin tänne ja Heikin hyväksyttäväksi.
import "../tahdet.css";
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import "@/components/tn20/visa3/visa3.css";
import "@/app/(tn20)/etusivu-v5.css";
import "@/app/(tn20)/peli/alypelit/alypelit.css";
import "./kirjasto.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import KelikameraNosto from "@/components/tn20/etusivu5/KelikameraNosto";
import KerrostaloKortti from "@/components/tn20/etusivu5/KerrostaloKortti";
import SaaniekkaKortti from "@/components/tn20/etusivu5/SaaniekkaKortti";
import { LeveaPromo, Vaakakortti } from "@/components/tn20/runko3/Kaista";
import { Promokortti } from "@/components/tn20/runko3/Mainospaikka";
import Megakortti from "@/components/tn20/runko3/Megakortti";
import { AlyPohja, HaastePohja, KumpiPohja, KuvaPohja, TuplaPohja } from "@/components/tn20/runko3/Pelirivi";
import TuplaPromo from "@/components/tn20/runko3/TuplaPromo";
import { KukaOlenPohja, TeemaPohja } from "@/components/tn20/tahdet/OmatPelit";
import TahdetKehys from "@/components/tn20/tahdet/TahdetKehys";
import { KerrostaloKokeile, TietopeliKortti } from "@/components/tn20/visa3/JaettuLohko";
import { helsinginPaiva } from "@/lib/aika";
import { vapaaTehtava } from "@/lib/alypelit/paiva";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { haeKaistapari, haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat, type Promo } from "@/lib/kokoelmat/runko3/promot";
import { ETUSIVUN_PELIMUODOT } from "@/lib/pelimuodot";
import kirjasto from "@/lib/promokirjasto.json";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { haeTahdet } from "@/lib/tahdet/data";
import { jarjestaHaaste } from "@/lib/visa2/data";
import { haePaiva3 } from "@/lib/visa3/paiva";

export const revalidate = 86400;
export const metadata: Metadata = { title: "Promokirjasto", robots: { index: false, follow: false } };

const LAHDE = "kirjasto";
const KUVAPELIT = ["jarjesta", "kuvavisat", "mika-maa", "kuntaliitos", "rajanaapurit", "junankuljettaja", "vaalipiiriketju"];
const TEEMA = "maantieto";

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
  const [saaniekka, kelikamera, kumpi, jarjestettava, mega, rivi, tahdet, visasivu] = await Promise.all([
    saaniekkaNosto().catch(() => null), kelikameraNosto(iso, false, true).catch(() => null),
    haeKaistapari({ kaistapari: { kumpi: "maailma" } }, iso), jarjestaHaaste("tunturit-korkeus", "Laita tunturit järjestykseen", iso).catch(() => null), haeMegavisa("suomen-kaupungit-mega", iso),
    vapaaTehtava("rakenna-rivi", { aihe: "muistojen-suomi", siemen: iso, iso }).catch(() => null), haeTahdet(), haePaiva3(iso).catch(() => null),
  ]);
  const elavat = { saaniekka, kelikamera };
  const promot = sopivat({ promot: ["saaniekka", "kerrostalokyttaaja", "tupla", "kelikamera", "mika-maa", "aikamatka"], tuplaPromo: TEEMA, pelit: { otsikko: "" } });
  const jarjesta: Promo | null = jarjestettava?.haaste ? { avain: "jarjesta", nimi: "Järjestä", lause: jarjestettava.otsikko, href: jarjestettava.haaste.href, kuva: "", haaste: jarjestettava.haaste } : null;
  const kaikki = [...promot, ...(kumpi ? [kumpi] : []), ...(jarjesta ? [jarjesta] : [])];
  const koossa = (koko: keyof typeof kirjasto.pelit) => kirjasto.pelit[koko].flatMap((avain) => kaikki.filter((p) => p.avain === avain && (avain !== "saaniekka" || saaniekka)));
  const tupla = promot.find((p) => p.avain === "tupla");
  return (
    <main className="kr3 kirjasto">
      <h1>Promokirjasto</h1>
      <p className="kirjasto-kapea">Avaa kirjasto tietokoneella: kortit ovat oikeissa mitoissaan vain siellä.</p>
      <Ryhma koko="levea">{koossa("levea").map((p) => <Kortti key={p.avain} peli={p.nimi} koko="levea"><LeveaPromo promo={p} elavat={elavat} iso={iso} entry={LAHDE} /></Kortti>)}</Ryhma>
      <Ryhma koko="vaaka">{koossa("vaaka").map((p) => <Kortti key={p.avain} peli={p.nimi} koko="vaaka"><Vaakakortti promo={p} elavat={elavat} entry={LAHDE} /></Kortti>)}</Ryhma>
      <Ryhma koko="pelirivi">
        {kumpi?.haaste && <Kortti peli="Kumpi?" koko="pelirivi"><KumpiPohja haaste={kumpi.haaste} /></Kortti>}
        {tupla && <Kortti peli={tupla.nimi} koko="pelirivi"><TuplaPohja aihe={tupla.lause} href={tupla.href} /></Kortti>}
        <Kortti peli="Kaksi totta, yksi tarua" koko="pelirivi"><HaastePohja kortti={{ tyyppi: "kaksi-totta", href: "/peli/kaksi-totta", otsikko: "Mikä väitteistä on tarua?" }} /></Kortti>
        {KUVAPELIT.flatMap((s) => ETUSIVUN_PELIMUODOT.filter((p) => p.slug === s)).map((p) => <Kortti key={p.slug} peli={p.nimi} koko="pelirivi"><KuvaPohja peli={p} /></Kortti>)}
        {rivi && <Kortti peli="Rakenna rivi" koko="pelirivi"><AlyPohja tehtava={rivi} kokoelma="nostalgia" /></Kortti>}
        {tahdet && (
          <TahdetKehys aineisto={{ tahdet: tahdet.tahdet, sukunimet: tahdet.sukunimet, paiva: tahdet.paiva }}>
            <Kortti peli="Kuka olen?" koko="pelirivi"><KukaOlenPohja /></Kortti>
            <Kortti peli="Tähtien teemavisa" koko="pelirivi"><TeemaPohja iso={iso} /></Kortti>
          </TahdetKehys>
        )}
      </Ryhma>
      {mega && <Ryhma koko="megavisa"><Kortti peli={mega.nimi} koko="megavisa"><Megakortti mega={mega} /></Kortti></Ryhma>}
      {mega && <Ryhma koko="megavisa-puhelin"><Kortti peli={mega.nimi} koko="megavisa-puhelin"><Megakortti mega={mega} muoto="puhelin" /></Kortti></Ryhma>}
      <Ryhma koko="tiivis">
        {saaniekka && <Kortti peli="Aamun Sääniekka" koko="tiivis"><SaaniekkaKortti {...saaniekka} entry={LAHDE} muoto="tiivis" /></Kortti>}
        {kelikamera && <Kortti peli="Kelikamera" koko="tiivis"><KelikameraNosto {...kelikamera} entry={LAHDE} muoto="tiivis" /></Kortti>}
      </Ryhma>
      <Ryhma koko="etusivu-alypeli"><Kortti peli="Kerrostalokyttääjä" koko="etusivu-alypeli"><div className="tn-es"><KerrostaloKortti iso={iso} heti /></div></Kortti></Ryhma>
      <Ryhma koko="kokeile">
        {visasivu?.tietopelit.map((p) => <Kortti key={p.laji} peli={p.nimi} koko="kokeile"><TietopeliKortti p={p} entry={LAHDE} /></Kortti>)}
        <Kortti peli="Kerrostalokyttääjä" koko="kokeile"><KerrostaloKokeile iso={iso} entry={LAHDE} /></Kortti>
      </Ryhma>
      {tupla && <Ryhma koko="kapea"><Kortti peli={tupla.nimi} koko="kapea"><TuplaPromo aihe={tupla.lause} href={tupla.href} muoto="kapea" /></Kortti></Ryhma>}
      <Ryhma koko="mainos">{promot.map((p) => <Kortti key={p.avain} peli={p.nimi} koko="mainos"><div className="kirjasto-mainos"><Promokortti promo={p} elavat={elavat} entry={LAHDE} /></div></Kortti>)}</Ryhma>
    </main>
  );
}
