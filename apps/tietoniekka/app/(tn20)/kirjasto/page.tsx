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
import "@/components/tn20/hubi/hubipohja.css";
import "./kirjasto.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nostokortti } from "@/components/tn20/alypelit/AlypelitHub";
import KelikameraNosto from "@/components/tn20/etusivu5/KelikameraNosto";
import KerrostaloKortti from "@/components/tn20/etusivu5/KerrostaloKortti";
import MikaMaaBanneri from "@/components/tn20/etusivu5/MikaMaaBanneri";
import ReittiNosto from "@/components/tn20/etusivu5/ReittiNosto";
import SaaniekkaKortti from "@/components/tn20/etusivu5/SaaniekkaKortti";
import { PaluuriviNakyma } from "@/components/tn20/hubi/Paluurivi";
import { Vaakakortti } from "@/components/tn20/hubi/Muotokortti";
import { Viikonkortti } from "@/components/tn20/hubi/KuvaAaniHub";
import type { ViikonKuva } from "@/components/tn20/hubi/ViikonKuvat";
import { esikatselukopio } from "@/lib/kuvavisat2026";
import Kokoelmabanneri from "@/components/tn20/kokoelma/Kokoelmabanneri";
import Hubibanneri from "@/components/tn20/hubi/Hubibanneri";
import Perhekortti from "@/components/tn20/hubi/Perhekortti";
import PaivanPromo from "@/components/tn20/promo/PaivanPromo";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { LeveaPromo } from "@/components/tn20/runko3/Kaista";
import { Promokortti } from "@/components/tn20/runko3/Mainospaikka";
import TuplaPromo from "@/components/tn20/runko3/TuplaPromo";
import { helsinginPaiva } from "@/lib/aika";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { kelikameraKierros, kelikameraNosto } from "@/lib/kelikamera/data";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat } from "@/lib/kokoelmat/runko3/promot";
import { kaksiTotta } from "@/lib/luontopelit";
import { haastePromo, karttapeliPromo, kuvavisaPromo, megavisaPromo, omaPromo, omaSeuraPromo, sanaetsivaPromo, sudokuPromo, tahtiPromot, visapakettiPromo, yhdistaPromo, yhdistaYleinenPromo, type Karttapeli, type KuvavisaAvain } from "@/lib/promo/data";
import { jarjestaPromo } from "@/lib/promo/jarjesta";
import { alypeliPromo, kartanlukijaPromo } from "@/lib/promo/alypelit";
import { pelinPerhe, peliperhe, PELIPERHEET, perheenPelit } from "@/lib/peliperheet";
import { kirjastonHubibannerit } from "@/lib/promo/hubibannerit";
import { BANNERIKOKOELMAT, kokoelmabanneri } from "@/lib/promo/kokoelmabannerit";
import { karttahubinKortti } from "@/lib/promo/karttapelit";
import { Karttabanneri, KarttakorttiNakyma } from "@/components/tn20/karttapelit/KarttapelitHub";
import kirjasto from "@/lib/promokirjasto.json";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { haeTahdet } from "@/lib/tahdet/data";
import { PROMOTEKSTIT } from "@/lib/promo/tekstit";
import { TIETOPELIT } from "@/lib/tietopelit/muodot";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { reittiNosto } from "@/lib/paivanPaikka";
import { maaKierros } from "@/lib/vihjepeli/data";
import { kumpiHaaste } from "@/lib/visa2/data";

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

/** Järjestä: henkilö, pitkä tapahtuma ja luku. */
const JARJESTA_PAKAT = ["presidentit", "nostalgia-80-ja-90-luvun-suomi", "kaupungit-asukasluku"];

/** Päivän pulmat: kolme tietopulmaa ja kaksi älypeliä (Kerrostalokyttääjä on omissa promoissaan). */
const PULMAT: AlyPeli[] = ["loyda-yhteys", "etsi-virhe", "joukko", "sanasokkelo", "leffailta"];
/** Hubin puhelinlistan pelit: Älypelit-perhe. */
const HUBILISTA: AlyPeli[] = ["kahvisudoku", "sanasokkelo", "leffailta", "sanaetsiva", "kerrostalokyttaaja"];

const VIIKON_KUVAT: ViikonKuva[] = (["rakennukset", "liput", "vaakunat", "linnut"] as const).map((t, i) => ({ src: esikatselukopio(t, 0), sovitus: i === 1 || i === 2 ? "contain" : "cover" }));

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
  const kelikamera = await kelikameraNosto(iso, false, true).catch(() => null);
  const [saaniekka, kartat, mega, jarjesta, tahdet, pulmat, lista, yhdista, haasteet, hubibannerit, kokoelmabannerit] = await Promise.all([
    saaniekkaNosto().catch(() => null), kelikameraKierros(iso).catch(() => null).then((k) => Promise.all([...perheenPelit("karttapelit"), "osavaltiot"].map((p) => karttahubinKortti(p, iso, k)))), haeMegavisa("suomen-kaupungit-mega", iso),
    Promise.all(JARJESTA_PAKAT.map((p) => jarjestaPromo(p, iso).catch(() => null))), haeTahdet(),
    Promise.all(PULMAT.map((p) => alypeliPromo(p, iso, LAHDE))), Promise.all(HUBILISTA.map((p) => alypeliPromo(p, iso, LAHDE))),
    Promise.all([yhdistaYleinenPromo(iso), ...YHDISTA_TEEMAT.map((t) => yhdistaPromo(t, iso))]),
    Promise.all([...KUMPI_TEEMAT.map((t) => kumpiHaaste(t, iso)), kaksiTotta(paivaIndeksi(iso))].map(async (h) => { const k = await h.catch(() => null); return k && haastePromo(k); })),
    kirjastonHubibannerit(iso),
    Promise.all(BANNERIKOKOELMAT.map((k) => kokoelmabanneri(k, iso))).then((l) => l.flatMap((b) => b ?? [])),
  ]);
  const elavat = { saaniekka, kelikamera };
  const omat = sopivat({ promot: ["saaniekka", "kerrostalokyttaaja", "tupla", "mika-maa", "kelikamera", "aikamatka"], tuplaPromo: TEEMA, pelit: { otsikko: "" } });
  const promot = [
    ...haasteet, ...yhdista, ...(await Promise.all(omat.map((p) => omaPromo(p, elavat, iso)))), omaSeuraPromo(iso),
    mega && megavisaPromo(mega), visapakettiPromo("Joulun visapaketti", "/visapaketti/joulu", "/20/juhlat/joulupoyta-800.webp"), ...KARTTAPELIT.map(karttapeliPromo),
    ...KUVAVISAT.map(kuvavisaPromo), ...jarjesta, sanaetsivaPromo(), ...(tahdet ? tahtiPromot(tahdet, iso) : []),
  ].flatMap((p) => p ?? []);
  const hubit = [...pulmat, kartanlukijaPromo()].flatMap((p) => p ?? []);
  const sokkelo = hubit.find((p) => p.avain === "sanasokkelo");
  const tupla = omat.find((p) => p.avain === "tupla");
  const pelipromot = (koko: Koko, pois: string[] = []) => [...promot, ...hubit].filter((p) => !pois.includes(p.avain)).map((p) => <Kortti key={`${p.avain}:${p.href}`} peli={p.tagi ? `${p.nimi} · ${p.tagi}` : p.nimi} koko={koko}><Pelipromo promo={p} entry={LAHDE} /></Kortti>);
  /** Päivän pelin kortti kolmessa tilassa: pelaamatta, kesken ja tehty. */
  const sudokut = (koko: Koko) => ([["", undefined], [", kesken", "kesken"], [", tehty", "tehty"]] as const).map(([n, tila]) => <Kortti key={`sudoku${n}`} peli={`${KAHVISUDOKU.nimi}${n}`} koko={koko}><Pelipromo promo={sudokuPromo()} tila={tila} entry={LAHDE} /></Kortti>);
  const leveat = omat.filter((p) => kirjasto.pelit.levea.includes(p.avain) && (p.avain !== "saaniekka" || saaniekka));
  /* Päivän pelien rivi: jokainen kolmannen paikan peli. Mikä maa? päivän vihjeellä. */
  const vihje = (await maaKierros(iso, null).catch(() => null))?.vihjeet[0] ?? null;
  const rivit = [
    saaniekka && { peli: "Aamun Sääniekka", kortti: <SaaniekkaKortti {...saaniekka} entry={LAHDE} muoto="rivi" /> },
    kelikamera && { peli: "Kelikamera", kortti: <KelikameraNosto {...kelikamera} entry={LAHDE} muoto="rivi" /> },
    { peli: "Mikä maa?", kortti: <MikaMaaBanneri href="/peli/mika-maa" vihje={vihje} /> },
    ...(["rajanaapurit", "kuntaliitos", "junankuljettaja", "kartanlukija"] as const).map((p) => { const d = reittiNosto(p, iso); return d && { peli: d.nimi, kortti: <ReittiNosto {...d} /> }; }),
  ].flatMap((r) => r || []);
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
        {hubit.filter((p) => p.paivan).flatMap((p) => (["kesken", "tehty"] as const).map((tila) => <Kortti key={`${p.avain}:${tila}`} peli={`${p.nimi}, ${tila}`} koko="pelirivi"><Pelipromo promo={p} tila={tila} entry={LAHDE} /></Kortti>))}
        {sokkelo && <Kortti peli={`${sokkelo.nimi}, oman hubin ulkopuolella`} koko="pelirivi"><Pelipromo promo={sokkelo} perhe={pelinPerhe(sokkelo.avain)?.nimi} entry={LAHDE} /></Kortti>}
      </Ryhma>
      <Ryhma koko="hubilista">
        {mega && <Kortti peli={mega.nimi} koko="hubilista"><Pelipromo promo={megavisaPromo(mega)} koko="hubilista" entry={LAHDE} /></Kortti>}
        <Kortti peli="Joulun visapaketti" koko="hubilista"><Pelipromo promo={visapakettiPromo("Joulun visapaketti", "/visapaketti/joulu", "/20/juhlat/joulupoyta-800.webp")} koko="hubilista" entry={LAHDE} /></Kortti>
        {lista.flatMap((p) => p ? [<Kortti key={p.avain} peli={p.nimi} koko="hubilista"><PaivanPromo promo={p} koko="hubilista" entry={LAHDE} /></Kortti>, <Kortti key={`${p.avain}:tehty`} peli={`${p.nimi}, tehty`} koko="hubilista"><Pelipromo promo={p} tila="tehty" koko="hubilista" entry={LAHDE} /></Kortti>] : [])}
      </Ryhma>
      <Ryhma koko="hubin-nosto">
        {lista.flatMap((p) => p ? ([["", null], [", kesken", "kesken"], [", tehty", "tehty"]] as const).filter(([, tila]) => tila !== "kesken" || !["sanasokkelo", "leffailta"].includes(p.avain)).map(([n, tila]) => <Kortti key={`${p.avain}${n}`} peli={`${p.nimi}${n}`} koko="hubin-nosto"><Nostokortti nosto={{ peli: p.avain as AlyPeli, nimi: p.nimi, kehote: p.kehote, kuva: p.kuva }} paiva={iso} tila={tila} href={p.href} /></Kortti>) : [])}
      </Ryhma>
      <Ryhma koko="hubin-nosto">
        {([null, "tehty"] as const).map((tila) => <Kortti key={tila ?? "auki"} peli={`Viikon kuvavisa${tila ? ", pelattu" : ""}`} koko="hubin-nosto"><Viikonkortti tila={tila} kuvat={VIIKON_KUVAT} /></Kortti>)}
      </Ryhma>
      <Ryhma koko="karttabanneri">
        {kartat.flatMap((k) => k ? [<Kortti key={k.peli} peli={k.nimi} koko="karttabanneri"><Karttabanneri k={k} tehty={false} /></Kortti>] : [])}
        {kartat[0] && <Kortti peli={`${kartat[0].nimi}, tehty`} koko="karttabanneri"><Karttabanneri k={kartat[0]} tehty /></Kortti>}
      </Ryhma>
      <Ryhma koko="karttakortti">
        <div className="kp-kortit">
          {kartat.flatMap((k) => k ? [<Kortti key={k.peli} peli={k.nimi} koko="karttakortti"><KarttakorttiNakyma k={k} /></Kortti>] : [])}
          {kartat[0] && <Kortti peli={`${kartat[0].nimi}, tehty`} koko="karttakortti"><KarttakorttiNakyma k={kartat[0]} tulos="4 p" /></Kortti>}
        </div>
      </Ryhma>
      {(["hubibanneri-levea", "hubibanneri-puhelin", "hubibanneri-mainos"] as const).map((koko) => (
        <Ryhma key={koko} koko={koko}>
          {hubibannerit.map((b) => <Kortti key={`${b.perhe}:${b.nosto.peli}`} peli={`${peliperhe(b.perhe).nimi} · ${b.nosto.nimi}`} koko={koko}><Hubibanneri b={b} entry={LAHDE} muoto={koko === "hubibanneri-mainos" ? "mainos" : undefined} /></Kortti>)}
        </Ryhma>
      ))}
      <Ryhma koko="perhekortti">
        {PELIPERHEET.map((p) => <Kortti key={p.avain} peli={p.nimi} koko="perhekortti"><Perhekortti perhe={p} /></Kortti>)}
        {PELIPERHEET.map((p) => <Kortti key={`${p.avain}:puhelin`} peli={`${p.nimi}, puhelin`} koko="perhekortti"><div className="kirjasto-puhelin"><Perhekortti perhe={p} /></div></Kortti>)}
      </Ryhma>
      <Ryhma koko="hubin-vaaka">
        {(["kuvavisat", "aanivisa"] as const).map((m) => { const p = kuvavisaPromo(m === "aanivisa" ? "aanivisa-linnut" : m); return <Kortti key={m} peli={p.nimi} koko="hubin-vaaka"><Vaakakortti muoto={m} nimi={p.nimi} lause={p.lause} aihe="Aihe" href={p.href} /></Kortti>; })}
        {TIETOPELIT.map((m) => <Kortti key={m.avain} peli={m.nimi} koko="hubin-vaaka"><Vaakakortti muoto={m.avain} nimi={m.nimi} lause={PROMOTEKSTIT[m.avain === "kumpi" ? "kumpi15" : m.avain].lause} aihe="Aihe" href={m.luettelo?.href ?? "/peli/tietopelit"} /></Kortti>)}
      </Ryhma>
      {(["kokoelmabanneri-levea", "kokoelmabanneri-puhelin"] as const).map((koko) => (
        <Ryhma key={koko} koko={koko}>{kokoelmabannerit.map((b) => <Kortti key={b.kokoelma} peli={b.nimi} koko={koko}><Kokoelmabanneri b={b} entry={LAHDE} /></Kortti>)}</Ryhma>
      ))}
      <Ryhma koko="paluurivi">
        <Kortti peli="Ei putkea" koko="paluurivi"><PaluuriviNakyma sana="pulmat" putki={0} kaikki={false} /></Kortti>
        <Kortti peli="Putki käynnissä" koko="paluurivi"><PaluuriviNakyma sana="pulmat" putki={3} kaikki={false} /></Kortti>
        <Kortti peli="Kaikki pelattu" koko="paluurivi"><PaluuriviNakyma sana="pulmat" putki={4} kaikki /></Kortti>
      </Ryhma>
      <Ryhma koko="tiivis">
        {saaniekka && <Kortti peli="Aamun Sääniekka" koko="tiivis"><SaaniekkaKortti {...saaniekka} entry={LAHDE} muoto="tiivis" /></Kortti>}
        {kelikamera && <Kortti peli="Kelikamera" koko="tiivis"><KelikameraNosto {...kelikamera} entry={LAHDE} muoto="tiivis" /></Kortti>}
      </Ryhma>
      <Ryhma koko="rivi">
        {[false, true].flatMap((puhelin) => rivit.map(({ peli, kortti }) => <Kortti key={`${peli}:${puhelin}`} peli={puhelin ? `${peli}, puhelin` : peli} koko="rivi"><div className={puhelin ? "tn-es kirjasto-puhelinrivi" : "tn-es tn-es-pp-sivu kirjasto-palsta"}>{kortti}</div></Kortti>))}
        <Kortti peli="Kerrostalokyttääjä, tietokone" koko="rivi"><div className="tn-es tn-es-pp-ala kirjasto-ala"><KerrostaloKortti iso={iso} heti /></div></Kortti>
        <Kortti peli="Kerrostalokyttääjä, puhelin" koko="rivi"><div className="tn-es kirjasto-puhelinrivi"><KerrostaloKortti iso={iso} heti /></div></Kortti>
      </Ryhma>
      {tupla && <Ryhma koko="kapea"><Kortti peli={tupla.nimi} koko="kapea"><TuplaPromo aihe={tupla.lause} href={tupla.href} muoto="kapea" /></Kortti></Ryhma>}
      <Ryhma koko="mainos">{omat.map((p) => <Kortti key={p.avain} peli={p.nimi} koko="mainos"><div className="kirjasto-mainos"><Promokortti promo={p} elavat={elavat} entry={LAHDE} /></div></Kortti>)}
        {promot.filter((p) => p.kuva.laji === "kumpi15" || p.kuva.laji === "yhdista").map((p) => <Kortti key={p.href} peli={p.tagi ? `${p.nimi} · ${p.tagi}` : p.nimi} koko="mainos"><Pelipromo promo={p} entry={LAHDE} muoto="mainos" /></Kortti>)}
      </Ryhma>
    </main>
  );
}
