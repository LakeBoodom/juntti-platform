// JUHLAT yhteisellä rungolla. Runko antaa heron ja "Pelaa vielä nämä" -osion, sisältö on sivun oma (JuhlatSisalto, CD
// "Juhlat ja pyhät – uudistus", Heikki 14.12.2026). Joulukaudella 1.12.–6.1. sivu on joulun: otsikko, päivän joulupeli,
// haaste ja joulun osiot. 7.1. alkaen herona lähin juhla, jolla on visa. Kaikki tulee pyynnön päivästä; esikatselussa
// ?pvm=2027-02-02 näyttää sivun sinä päivänä.
import "../../runko.css";
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getSupabase } from "@/lib/supabase";
import { helsinginPaiva } from "@/lib/aika";
import KokoelmaRunko from "@/components/tn20/runko/KokoelmaRunko";
import Jouluhaaste from "@/components/tn20/juhlat/Jouluhaaste";
import JuhlatSisalto, { Juhlalaskuri, type Joulukausi, type JuhlaKortti, type Siru } from "@/components/tn20/juhlat/JuhlatSisalto";
import { haeRunkoData } from "@/lib/kokoelmat/data";
import { juhlatKokoelma } from "@/lib/kokoelmat/juhlat";
import { joulukaudella } from "@/lib/jouluJulkaisu";
import { PELIN_AVAIMET, joulupelit, paivanJoulupeli } from "@/lib/joulupelit";
import { haasteet } from "@/lib/jouluhaasteet";
import { JUHLAT, JUHLAT_KOKOELMA, JUHLAT_SIVU, juhlaKalenteri, lahinJuhla, lyhyt, nostettava, paavisa, paiviaValissa, pvm } from "@/lib/juhlat";
import { LAPSET_SIVU, haeLastenVisat, lapsetNakyvissa } from "@/lib/lapset/data";
import { lastenPaketti } from "@/lib/lapset/paketti";
import { korttiHref, listaaVisapaketit, pelattuAvain, valitsinNakyy } from "@/lib/visapaketit";

/* SEO-erä A4: ISR 5 min (esikatselun ?pvm= luetaan vain previewissä). */
export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";
const ESIKATSELU = process.env.VERCEL_ENV !== "production";

export const metadata: Metadata = {
  title: "Juhlat — tietovisat vuoden juhliin ja perinteisiin",
  description:
    "Tietovisat halloweenista jouluun ja vappuun: juhlien historia, perinteet ja herkut. Ilmaisia visoja ilman kirjautumista.",
  alternates: { canonical: `${SITE_URL}${JUHLAT_SIVU}` },
  ...jakoMeta({
    url: `${SITE_URL}${JUHLAT_SIVU}`,
    title: "Juhlat — tietovisat vuoden juhliin",
    description: "Visat vuoden juhliin ja perinteisiin.",
    kuva: "/og/kokoelma/juhlat",
  }),
};

export default async function JuhlatSivu({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = ESIKATSELU ? await searchParams : {};
  const simPvm = ESIKATSELU && typeof sp.pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.pvm) ? sp.pvm : null;
  const sb = getSupabase();
  if (!sb) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;

  const { data } = await sb.from("quiz_cards" as never).select("slug").eq("collection", JUHLAT_KOKOELMA);
  const julkaistut = new Set(((data ?? []) as unknown as { slug: string }[]).map((r) => r.slug));
  const hp = simPvm ? (([vuosi, kk, pv]) => ({ vuosi, kk, pv }))(simPvm.split("-").map(Number)) : helsinginPaiva();
  const tanaan = pvm(hp.vuosi, hp.kk, hp.pv);
  const kalenteri = juhlaKalenteri(tanaan, julkaistut);
  const kausi = joulukaudella(hp);
  const jouluJuhla = kalenteri.find((o) => o.slug === "joulu") ?? null;
  const heroJuhla = kausi ? jouluJuhla : lahinJuhla(kalenteri);

  const [d, lastenVisat, paketit] = await Promise.all([
    haeRunkoData(juhlatKokoelma(kalenteri, heroJuhla, kausi)),
    kausi && lapsetNakyvissa() ? haeLastenVisat() : [],
    kausi ? listaaVisapaketit() : [],
  ]);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;

  /* Osion visat; yhteinen visa (Isän- ja äitienpäivä) on rungossa vain lähimmällä juhlalla, joten juhlan visa haetaan slugilla. */
  const osionVisat = (slug: string) => d.osiot.filter((o) => o.slug === slug).flatMap((o) => [...(o.b ? [o.b] : []), ...o.kortit]);
  const visat = new Map(d.osiot.flatMap((o) => osionVisat(o.slug)).map((v) => [v.slug, v]));
  const juhlat = kalenteri.flatMap((o) => {
    const visa = o.julkaistut.length ? visat.get(paavisa(o)) : undefined;
    return visa ? [{ o, visa }] : [];
  });

  /* ── Joulukausi ── */
  const aatto = pvm(hp.kk === 12 ? hp.vuosi : hp.vuosi - 1, 12, 24);
  const joulunVisat = osionVisat("joulu");
  let joulu: Joulukausi | null = null;
  let nappi: { href: string; teksti: string } | null = null;
  let haaste: { kohteet: string[][]; visat: string[] } | null = null;
  if (kausi && joulunVisat.length) {
    const lapsille = new Map(lastenVisat.map((v) => [v.slug, v]));
    const lapset = joulunVisat.flatMap((v) => lapsille.get(v.slug) ?? []).sort((a, b) => a.ika.localeCompare(b.ika) || a.otsikko.localeCompare(b.otsikko, "fi"));
    const aikuiset = joulunVisat.filter((v) => !v.meta.startsWith("Lapsille"));
    const iso = simPvm ?? helsinginPaiva().iso;
    const korttipelit = joulupelit(iso);
    const pelit = korttipelit ? await haasteet(korttipelit, iso) : null;
    const paketti = paketit.find((p) => p.slug === "joulu") ?? null;
    /* 24.–26.12. koko perheen visapaketti, muulloin päivän kierto: pelit, visat ja lasten visat. */
    const pyhina = tanaan >= aatto && tanaan <= aatto + 2 * 864e5;
    const kierto = paivanJoulupeli([pelit?.kortit.map((k) => k.href) ?? [], aikuiset.map((v) => v.href), lapset.map((v) => `/visa/${v.slug}`)], hp);
    nappi = pyhina && paketti
      ? { href: korttiHref(paketti), teksti: `Pelaa ${paketti.otsikko}` }
      : kierto ? { href: kierto, teksti: "Pelaa päivän joulupeli" } : null;
    const idt = [...aikuiset, ...lapset].map((v) => v.id);
    haaste = {
      visat: idt,
      kohteet: [...idt.map((id) => [id]), ...(pelit?.kortit.map((k) => PELIN_AVAIMET[k.tyyppi]) ?? []), ...(paketti ? [[pelattuAvain(paketti, "aikuiset")]] : [])],
    };
    joulu = {
      pelit, paketti, aikuiset, lapset, visoja: idt.length, tanaan: nappi?.href ?? null, lapsetHref: LAPSET_SIVU,
      lastenPaketti: paketti && valitsinNakyy(paketti) && paketti.kysymyksia.lapset ? lastenPaketti(paketti) : null,
    };
  } else if (heroJuhla && visat.has(paavisa(heroJuhla))) {
    nappi = { href: visat.get(paavisa(heroJuhla))!.href, teksti: "Aloita visa" };
  }

  /* Laskuri: joulukaudella tapaninpäivään asti jouluaatto, sitten vuoden vaihtuminen ja loppiainen. */
  const laskettava = kausi && tanaan > aatto + 2 * 864e5 ? nostettava(kalenteri) : heroJuhla;
  const kohde = laskettava ? laskettava.alku + (laskettava.kohde ?? 0) * 864e5 : 0;

  const seuraavat: JuhlaKortti[] = juhlat
    .filter(({ o }) => (joulu ? o.slug !== "joulu" && o.alku > aatto : o.slug !== heroJuhla?.slug))
    .slice(0, 2)
    .map(({ o, visa }) => ({ slug: o.slug, pvm: lyhyt(o.alku), nimi: o.nimi, visa }));

  /* Sirut seuraavasta alkaen: kalenteri alkaa tästä päivästä, joten menneet ovat viimeisinä. Sama visa = yksi siru. */
  const sirut: Siru[] = [];
  for (const { o, visa } of juhlat) {
    if (o.slug === "joulu") {
      if (!joulu) sirut.push({ slug: o.slug, nimi: o.nimi, href: "#joulu" });
      continue;
    }
    if (sirut.some((x) => x.href === visa.href)) continue;
    sirut.push({ slug: o.slug, nimi: o.slug === "isanpaiva" || o.slug === "aitienpaiva" ? "Äiti- ja isänpäivä" : o.nimi, href: visa.href });
  }

  /* Joulu on "Viime juhla", kunnes jokin loppiaisen jälkeinen juhla (Runebergin päivä) on ohi. */
  const viimeJuhla = !kausi && !JUHLAT.some((j) => {
    const alku = j.paiva(hp.vuosi);
    return j.visat.some((v) => julkaistut.has(v)) && alku > pvm(hp.vuosi, 1, 6) && alku + (j.loppu ?? 0) * 864e5 < tanaan;
  });

  /* Kausipelit ovat sivun alussa, eivät alareunan pelihyllyssä. Visapaketti on sivun omassa sisällössä. */
  d.pelit = d.pelit.filter((p) => !p.kausi);
  const runko = { ...d, paketti: null };
  return (
    <KokoelmaRunko
      d={runko}
      heroLisa={
        <>
          {laskettava && <Juhlalaskuri paivia={paiviaValissa(kohde, tanaan)} ill={laskettava.ill} tervehdys={laskettava.tervehdys ?? laskettava.nimi} />}
          {nappi && <a className="rk-cta tn-cta-lime" href={nappi.href}>{nappi.teksti} <span aria-hidden="true">→</span></a>}
          {haaste && <Jouluhaaste kohteet={haaste.kohteet} visat={haaste.visat} />}
        </>
      }
      sisalto={<JuhlatSisalto joulu={joulu} seuraavat={seuraavat} ympariVuoden={osionVisat("ympari-vuoden")} sirut={sirut} joulunVisat={joulunVisat} viimeJuhla={viimeJuhla} />}
    />
  );
}
