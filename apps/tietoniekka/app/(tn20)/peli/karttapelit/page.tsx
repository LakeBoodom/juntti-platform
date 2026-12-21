// KARTTAPELIT 2.4 /peli/karttapelit (CD-paketti "Karttapelit 2.4" 17.12.2026; Heikki hyväksyi ilmeen, konseptin ja sinisen
// pohjan kokeiluna). Tummansininen karttailme korkeuskäyrineen vain Karttapeleissä (karttapelit24.css).
// 1) Otsikko, Suomen päivä ja Karttapassi (montako peliä pelattu tänään tässä selaimessa, lib/karttapassi.ts).
// 2) Yksi päivän nosto (lib/karttapelit.ts paivanNosto: toimituksellinen taulukko + viikonpäivän kierto). Pelattu nosto
//    väistyy seuraavan pelaamattoman tieltä (selaimessa, components/tn20/karttapelit/KarttapelitHub.tsx).
// 3) Lisää karttapelejä: Kaikki / Tunnista paikka / Löydä reitti. Kuvat kierroksen datasta: reittipeleissä viikon reitin
//    juliste (/og/reitti/<peli>/juliste*, vain lähtö ja maali), Kelikamerassa nykyinen julkaistu kuva, Mikä maa? -tunnus.
// 4) Näin pelaat ja Lähteet ja rajaukset korttien alla (HUB-RUNKO 6). Aiempi HubHero + HubRivit -versio: git 17348d9.
// Kokoava sivu, joten ylänavigaatio ja murupolku (lib/nav.ts PELIMUOTOHUBIT).

import type { Metadata } from "next";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import KarttapelitHub, { type HubPeli } from "@/components/tn20/karttapelit/KarttapelitHub";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import { KL_KUNTIA } from "@/lib/kuntaliitos";
import { helsinginPaiva } from "@/lib/aika";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { KARTTAPELIT, KARTTAPELIT_24, KARTTAPELIT_SIVU, paivanNosto } from "@/lib/karttapelit";
import { RN_SIVU, RN_USA_SIVU } from "@/lib/rajanaapurit";
import { KL_SIVU } from "@/lib/kuntaliitos";
import type { PassiPeli } from "@/lib/karttapassi";
import "./karttapelit24.css";
import { KL_LAHDE } from "@/lib/kuntaliitos/reitti";
import { RN_LAHDE } from "@/lib/rajanaapurit/reitti";
import { USA_LAHDE } from "@/lib/rajanaapurit/osavaltiot";
import { maanantai, viikonReitti, viikonSiemen } from "@/lib/reittipeli/viikonReitit";
import { maaKierros } from "@/lib/vihjepeli/data";
import { MAA_JULKAISU } from "@/lib/vihjepeli/aiheet/maa";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import { JK_OLETUSTASO, JK_SIVU } from "@/lib/junankuljettaja";
import { kelikameraArkisto, kelikameraKierros } from "@/lib/kelikamera/data";
import { KK_JULKAISU, KK_SIVU, seuraavaKameraTeksti } from "@/lib/kelikamera/kelikamera";
import { JK_LAHDE, paivanValinta } from "@/lib/junankuljettaja/vuoro";
import { SN_SIVU } from "@/lib/saaniekka/nimet";

/* Viikon reitti vaihtuu maanantaina ja Mikä maa? -päivä keskiyöllä → sivu uusitaan 10 minuutin välein. */
export const revalidate = 600;

/* SEO (Heikki 17.12.2026, Karttapelit 2.4 §4): hub esittelee koko valikoiman, ei vain reittipelejä. */
const OTSIKKO = "Karttapelit – Tunnista paikka ja löydä reitti";
const KUVAUS = "Pelaa maksuttomia karttapelejä. Tunnista päivän maa, arvaa kelikameran sijainti tai rakenna reitti Suomessa ja maailmalla. Uutta pelattavaa joka päivä.";

export const metadata: Metadata = {
  title: `${OTSIKKO} | Tietoniekka`,
  description: KUVAUS,
  alternates: { canonical: KARTTAPELIT_SIVU },
  ...jakoMeta({ title: OTSIKKO, description: KUVAUS, url: KARTTAPELIT_SIVU, kuva: "/og/sivu/karttapelit" }),
};

const LAHTEET = { rajanaapurit: RN_LAHDE, kuntaliitos: KL_LAHDE, osavaltiot: USA_LAHDE };

/** Reittipelien juliste: nosto desktopilla 1,6:1, kortti ja mobiilin nosto 2,4:1, mobiilin kortti ~1:1 (molemmat päät näkyvät). */
const juliste = (peli: string, siemen: string) => ({
  nosto: { src: `/og/reitti/${peli}/juliste?reitti=${siemen}`, mobiili: `/og/reitti/${peli}/juliste_kortti?reitti=${siemen}` },
  kortti: { src: `/og/reitti/${peli}/juliste_kortti?reitti=${siemen}`, mobiili: `/og/reitti/${peli}/juliste_ruutu?reitti=${siemen}` },
});
/** Supabase-tallennuksen kuvan pienennös (sama kuin lib/kelikamera/data.ts kelikameraNosto). */
const pienennos = (src: string, w: number) => `${src.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/")}?width=${w}&quality=72`;
const VIIKONPAIVA = ["su", "ma", "ti", "ke", "to", "pe", "la"];
const LUKU = ["nolla", "yksi", "kaksi", "kolme", "neljä", "viisi", "kuusi", "seitsemän", "kahdeksan"];

export default async function KarttapelitSivu() {
  const iso = helsinginPaiva().iso;
  const viikko = maanantai(iso);
  const siemen = viikonSiemen(viikko);
  const esikatselu = process.env.VERCEL_ENV !== "production";
  /* Mikä maa? tuotannossa julkaisupäivästä (MAA_JULKAISU). Kierros haetaan, jotta kortti näkyy vain kun päivän maa on olemassa. */
  const mm = iso >= MAA_JULKAISU || esikatselu ? await maaKierros(iso, null) : null;
  /* Kelikamera: vain julkaistu kuva (kelikameraKierros = uusin kamera, joka on julkaistu viimeistään tänään). Selaimelle
     menee vain kuvan osoite ja kierroksen päivä, ei paikkaa eikä vihjeitä. */
  const kk = iso >= KK_JULKAISU || esikatselu ? await kelikameraKierros(iso) : null;
  /* Karttapassi: Kelikameran pelattavat kierrokset (uusin + arkisto). Jos pelaaja on pelannut ne kaikki aiemmin, passin
     tavoite on yhtä pienempi ja Kelikameran rivi kertoo seuraavan kameran päivän. */
  const kkArkisto = kk ? await kelikameraArkisto(iso) : [];
  const kkPassi = kk ? { kierrokset: [...new Set([kk.iso, ...kkArkisto.map((a) => a.iso)])], seuraava: seuraavaKameraTeksti(iso) } : null;
  const jk = paivanValinta(iso, JK_OLETUSTASO).reitti;
  const valit = LUKU[KL_KUNTIA - 2];
  const reitti = (id: "rajanaapurit" | "osavaltiot" | "kuntaliitos", href: string, alueet: string): Omit<HubPeli, "nimi" | "ryhma"> => ({
    id, tehtava: viikonReitti(id, viikko)?.otsikko ?? "Viikon reitti", lupaus: `Saatko ${valit} ${alueet} oikeaan järjestykseen?`,
    cta: "Valitse reitti", href, ...juliste(id, siemen),
  });
  const tiedot: Partial<Record<PassiPeli, Omit<HubPeli, "nimi" | "ryhma">>> = {
    junankuljettaja: {
      id: "junankuljettaja", tehtava: jk.otsikko, lupaus: `Saatko ${valit} asemaa oikeaan järjestykseen?`, cta: "Lähde matkaan", href: JK_SIVU,
      nosto: { src: "/20/karttapelit/juna-1200.webp", srcSet: "/20/karttapelit/juna-640.webp 640w, /20/karttapelit/juna-1200.webp 1200w" },
      kortti: { src: "/20/karttapelit/juna-640.webp" },
    },
    ...(kk ? { kelikamera: {
      id: "kelikamera" as const, tehtava: "Missä päin Suomea ollaan?", lupaus: "Tunnista paikka aidosta kelikamerakuvasta.", cta: "Arvaa paikka", href: KK_SIVU,
      nosto: { src: pienennos(kk.kuva.src, 800), srcSet: `${pienennos(kk.kuva.src, 480)} 480w, ${pienennos(kk.kuva.src, 800)} 800w` },
      kortti: { src: pienennos(kk.kuva.src, 480) },
    } } : {}),
    ...(mm ? { "mika-maa": {
      id: "mika-maa" as const, tehtava: "Tunnistatko päivän maan?", lupaus: "Arvaa maa vihjeistä. Väärä vastaus kertoo suunnan ja etäisyyden.", cta: "Arvaa päivän maa", href: MM_SIVU,
      nosto: { src: "", tutka: true }, kortti: { src: "", tutka: true },
    } } : {}),
    /* Sääniekka (julkaisu 22.12.2026): päivän sää kartalla, aamu klo 5.30 ja ilta klo 18.30. */
    saaniekka: {
      id: "saaniekka", tehtava: "Missä Suomessa oli kylmintä?", lupaus: "Arvaa kartalta päivän sään ääripäät.", cta: "Arvaa kartalta", href: SN_SIVU,
      nosto: { src: "/20/saaniekka/hero.webp", srcSet: "/20/saaniekka/hero-800.webp 800w, /20/saaniekka/hero.webp 1600w" },
      kortti: { src: "/20/saaniekka/kortti.webp" },
    },
    rajanaapurit: reitti("rajanaapurit", RN_SIVU, "maata"),
    osavaltiot: reitti("osavaltiot", RN_USA_SIVU, "osavaltiota"),
    kuntaliitos: reitti("kuntaliitos", KL_SIVU, "kuntaa"),
  };
  const pelit: HubPeli[] = KARTTAPELIT_24.flatMap((p) => (tiedot[p.id] ? [{ ...tiedot[p.id]!, nimi: p.nimi, tavut: p.tavut, ryhma: p.ryhma }] : []));
  const nosto = paivanNosto(iso, pelit.map((p) => p.id));
  const [, kuu, pv] = iso.split("-").map(Number);
  const paiva = `${VIIKONPAIVA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kuu}.`;
  return (
    <PeliKehys iho="tumma" className="kp24">
      <JsonLd data={peliLd({ name: "Karttapelit", url: KARTTAPELIT_SIVU, description: KUVAUS })} />
      <Crumbs items={[{ label: "Karttapelit" }]} />
      <main>
        <KarttapelitHub
          pelit={pelit}
          nosto={nosto}
          paiva={paiva}
          kk={kkPassi}
          alla={
            <>
              {/* Näin pelaat (HUB-RUNKO 6): jaettu NainPelaat auki; lähteet suljettuna osiona korttien alle. */}
              <NainPelaat
                className="kp-nain"
                kohdat={[
                  { merkki: { kuvake: "tahtain" }, otsikko: "Tunnista paikka", teksti: "Tunnista maa tai löydä paikka Suomesta. Käytä vihjeitä, jos tarvitset apua." },
                  { merkki: { kuvake: "reitti" }, otsikko: "Löydä reitti", teksti: "Kulje maasta, kunnasta tai asemalta seuraavalle. Valitse viikon haaste tai oma alueesi." },
                  { merkki: { kuvake: "passi" }, otsikko: "Kerää karttapassi", teksti: "Jokaisesta loppuun pelatusta pelimuodosta saat merkinnän. Montako keräät tänään?" },
                ]}
              />
              <HubOhjeet
                kohdat={[{
                  otsikko: "Lähteet ja rajaukset",
                  sisalto: (
                    <ul>
                      {KARTTAPELIT.map((k) => (
                        <li key={k.peli}><b>{k.peli === "osavaltiot" ? "Osavaltionaapurit" : k.laji}.</b> {k.huomautus} {LAHTEET[k.peli]}</li>
                      ))}
                      <li><b>Junankuljettaja.</b> Reitit ja asemien järjestys ovat yhden aikataulun mukaisen junan pysähdyksiä, joten kaikki radan asemat eivät ole mukana. {JK_LAHDE}</li>
                    </ul>
                  ),
                }]}
              />
            </>
          }
        />
      </main>
    </PeliKehys>
  );
}
