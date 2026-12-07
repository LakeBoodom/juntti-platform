// AIKAMATKA: /aikamatka/<vuosi> ja /aikamatka/<alku>-luku (Heikki 7.12.2026).
//
// Kysymykset muodostetaan vuosikorteista (lib/aikamatkaKortit.ts), ei käsin kirjoitetuista visoista. Sama pelinäkymä
// kuin Megavisoilla (GameClient + pelikehys): aloitusnäkymä ja Näin pelaat, ?aloita=1 (hubin Pelaa-nappi) vie suoraan
// 1. kysymykseen, tulosnäkymästä seuraavaan vuoteen. Arvonta on siemenellinen, joten jaettu linkki (?tulos=7-10) antaa
// kaverille samat kysymykset ja vertailun.
//
// /aikamatka/1994: peli + palvelimella renderöity "Syntyneet vuonna 1994" -lista henkilösivuille (ei vuoden
// kohokohtia: ne paljastaisivat vastaukset). Hakutulosotsikko "Takaisin vuoteen 1994 – tietovisa vuoden tapahtumista".
// /aikamatka/1990-luku: vuosikymmenpeli ("<tapahtuma> – minä vuonna?") + vuosikymmenen vuodet hubin riveinä.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GameClient, { type GameQuiz, type GameQuestion } from "../../peli/GameClient";
import HubRivit, { type RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";
import type { OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import "@/components/tn20/korttirivi/hub.css";
import { jakoMeta, jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { haeHakemisto } from "@/lib/henkilot";
import { seuraavatPelit } from "@/lib/pelimuodot";
import {
  AIKAMATKA_JULKAISTU, AIKAMATKA_POLKU, aikamatkaNakyvissa, vuosiPolku, vuosikymmen, vuosikymmenPolku, vuosikymmenTiedot,
  vuosikymmenelle,
} from "@/lib/aikamatka";
import { haeVuodet, vuodenKysymykset, vuosikymmenenKysymykset } from "@/lib/aikamatkaKortit";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ vuosi: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/** "1994" → vuosi, "1990-luku" → vuosikymmen; muuten null. */
function tulkitse(osa: string): { vuosi: number } | { alku: number } | null {
  const v = /^(\d{4})$/.exec(osa);
  if (v) return { vuosi: Number(v[1]) };
  const k = /^(\d{3}0)-luku$/.exec(osa);
  if (k && vuosikymmenTiedot(Number(k[1]))) return { alku: Number(k[1]) };
  return null;
}

const eiIndeksia = AIKAMATKA_JULKAISTU ? {} : { robots: { index: false, follow: false } };
const KULTA = "#E8A320";

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const t = tulkitse((await params).vuosi);
  if (!t) return {};
  const sp = await searchParams;
  if ("alku" in t) {
    const title = `Takaisin ${vuosikymmenelle(t.alku)} – vuosien tietovisat | Tietoniekka`;
    const description = `${vuosikymmenTiedot(t.alku)!.kuvaus}. Muistatko, minä vuonna mikäkin tapahtui?`;
    const url = vuosikymmenPolku(t.alku);
    return {
      title: { absolute: title }, description, alternates: { canonical: url },
      ...jakoMeta({ title: `Takaisin ${vuosikymmenelle(t.alku)}`, description, url: jakoOsoite(url, sp, ["tulos"]), kuva: "/og/sivu/aikamatka" }),
      ...eiIndeksia,
    };
  }
  const url = vuosiPolku(t.vuosi);
  const description = `Mitä vuonna ${t.vuosi} tapahtui? Urheilua, musiikkia, tv:tä ja uutisia Suomesta ja maailmalta. Ilmainen tietovisa, ei kirjautumista.`;
  return {
    title: { absolute: `Takaisin vuoteen ${t.vuosi} – tietovisa vuoden tapahtumista | Tietoniekka` },
    description,
    alternates: { canonical: url },
    ...jakoMeta({ title: `Takaisin vuoteen ${t.vuosi}`, description, url: jakoOsoite(url, sp, ["tulos"]), kuva: "/og/sivu/aikamatka" }),
    ...eiIndeksia,
  };
}

/** Yhteinen pelin kuori: GameQuiz kehyksellä (sama kuin Megavisat). */
function aikamatkaPeli(o: {
  otsikko: string; polku: string; lause: string; kysymykset: GameQuestion[]; sp: Record<string, string | string[] | undefined>;
  nainPelaat: [OhjeKortti, OhjeKortti, OhjeKortti]; jatko: { teksti: string; href: string } | null;
}): GameQuiz {
  const n = o.kysymykset.length;
  const t = jaettuTulos(o.sp.tulos);
  return {
    id: "",
    title: o.otsikko,
    teaser: o.lause,
    collectionLabel: "Aikamatka",
    genreLabel: `${n} kysymystä`,
    hubHref: AIKAMATKA_POLKU,
    bgImg: "/20/aikamatka/hero-900.webp",
    accent: KULTA,
    isSankari: false,
    kind: "teksti",
    challengePath: o.polku,
    autoStart: o.sp.aloita === "1",
    haaste: t && t.kaikki === n ? { oikein: t.n, kysymyksia: t.kaikki, pisteet: 0 } : undefined,
    jakoNimi: o.otsikko,
    kehys: {
      peli: "Aikamatka",
      koti: { href: AIKAMATKA_POLKU, nimi: "Aikamatka" },
      lause: o.lause,
      alarivi: `${n} kysymystä`,
      nainPelaat: o.nainPelaat,
      seuraavat: seuraavatPelit("aikamatka", undefined, 3),
      aloita: "Aloita",
      jatko: o.jatko,
    },
    questions: o.kysymykset,
    related: [],
  };
}

export default async function AikamatkaVuosi({ params, searchParams }: Props) {
  if (!aikamatkaNakyvissa()) notFound();
  const t = tulkitse((await params).vuosi);
  if (!t) notFound();
  const sp = await searchParams;
  if ("alku" in t) return <Vuosikymmen alku={t.alku} sp={sp} />;

  const vuodet = (await haeVuodet()).map((v) => v.vuosi);
  if (!vuodet.includes(t.vuosi)) notFound();
  const kysymykset = await vuodenKysymykset(t.vuosi);
  if (!kysymykset) notFound();
  const seuraava = vuodet.find((v) => v > t.vuosi) ?? null;

  const peli = aikamatkaPeli({
    otsikko: `Takaisin vuoteen ${t.vuosi}`,
    polku: vuosiPolku(t.vuosi),
    lause: `Mitä vuonna ${t.vuosi} tapahtui?`,
    kysymykset,
    sp,
    nainPelaat: [
      { merkki: String(kysymykset.length), otsikko: "Vuoden tapahtumat", teksti: "Tunnista, mikä tapahtui juuri tänä vuonna ja mikä vähän ennen tai jälkeen." },
      { merkki: { kuvake: "vaihto" }, otsikko: "Kumpi ensin?", teksti: "Osassa kysymyksistä valitset, kumpi kahdesta tapahtui vuoden aikana aiemmin." },
      { merkki: { kuvake: "nuoli" }, otsikko: "Haasta kaveri", teksti: "Kaveri saa linkistä samat kysymykset. Muistaako hän vuoden paremmin?" },
    ],
    jatko: seuraava ? { teksti: `Pelaa vuosi ${seuraava}`, href: `${vuosiPolku(seuraava)}?aloita=1` } : null,
  });

  const syntyneet = (await haeHakemisto())
    .filter((r) => r.synt?.y === t.vuosi)
    .sort((a, b) => a.synt!.m - b.synt!.m || a.synt!.d - b.synt!.d);

  return (
    <>
      <GameClient quiz={peli} />
      {syntyneet.length ? (
        <section className="tn-seo-related tn-seo-ssr" data-tn-entry="aikamatka:syntyneet">
          <div className="tn-seo-in">
            <h2>Syntyneet vuonna {t.vuosi}</h2>
            <ul>
              {syntyneet.map((r) => (
                <li key={r.href}>
                  <a href={r.href}>{r.name}</a>
                  <span> · {r.meta}</span>
                </li>
              ))}
            </ul>
            <a className="tn-seo-hub" href={AIKAMATKA_POLKU}>
              Aikamatka →
            </a>
          </div>
        </section>
      ) : null}
    </>
  );
}

async function Vuosikymmen({ alku, sp }: { alku: number; sp: Record<string, string | string[] | undefined> }) {
  const d = vuosikymmenTiedot(alku)!;
  const vuodet = (await haeVuodet()).filter((v) => vuosikymmen(v.vuosi) === alku);
  const kysymykset = await vuosikymmenenKysymykset(alku);
  if (!vuodet.length || !kysymykset) notFound();
  const rivit: RiviKortti[] = vuodet.map((v) => ({
    href: vuosiPolku(v.vuosi),
    kuva: null,
    kuvaton: String(v.vuosi),
    nimi: `Takaisin vuoteen ${v.vuosi}`,
  }));
  const peli = aikamatkaPeli({
    otsikko: `Takaisin ${vuosikymmenelle(alku)}`,
    polku: vuosikymmenPolku(alku),
    lause: `${d.kuvaus}. Minä vuonna mikäkin tapahtui?`,
    kysymykset,
    sp,
    nainPelaat: [
      { merkki: String(kysymykset.length), otsikko: "Minä vuonna?", teksti: `Jokaisessa kysymyksessä on tapahtuma ${alku}-luvulta ja neljä vuotta.` },
      { merkki: { kuvake: "kello" }, otsikko: "Lähellä ei riitä", teksti: "Vuodet ovat lähekkäin, joten muistin pitää olla tarkka." },
      { merkki: { kuvake: "nuoli" }, otsikko: "Haasta kaveri", teksti: "Kaveri saa linkistä samat kysymykset." },
    ],
    jatko: { teksti: `Pelaa vuosi ${vuodet[0].vuosi}`, href: `${vuosiPolku(vuodet[0].vuosi)}?aloita=1` },
  });
  return (
    <>
      <GameClient quiz={peli} />
      <section className="tn-seo-related tn-seo-ssr" data-tn-entry="aikamatka:vuodet">
        <div className="tn-seo-in hub">
          <h2>{d.nimi} vuosi kerrallaan</h2>
          <HubRivit kortit={rivit} nimi={d.nimi} eager={0} />
        </div>
      </section>
    </>
  );
}
