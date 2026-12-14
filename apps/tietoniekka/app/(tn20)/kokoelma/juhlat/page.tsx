// JUHLAT yhteisellä rungolla. Runko antaa heron ja "Pelaa vielä nämä" -osion, sisältö on sivun oma (JuhlatSisalto,
// CD "Juhlat ja pyhät – uudistus" vaihe 1, Heikki 14.12.2026): kaudella joulu ja sen pelit ylhäällä, muut juhlat
// listana. Osiot tulevat pyynnön päivästä (lib/kokoelmat/juhlat.ts). Esikatselussa ?pvm=2027-02-02 näyttää sivun sinä päivänä.
import "../../runko.css";
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getSupabase } from "@/lib/supabase";
import { helsinginPaiva } from "@/lib/aika";
import KokoelmaRunko from "@/components/tn20/runko/KokoelmaRunko";
import JuhlatSisalto, { Juhlalaskuri, type JuhlanVisat, type ListanJuhla } from "@/components/tn20/juhlat/JuhlatSisalto";
import { haeRunkoData } from "@/lib/kokoelmat/data";
import { juhlatKokoelma } from "@/lib/kokoelmat/juhlat";
import { joulupelit } from "@/lib/joulupelit";
import { JUHLAT_KOKOELMA, JUHLAT_SIVU, juhlaKalenteri, lyhyt, nostettava, paavisa, paiviaValissa, pitka, pvm } from "@/lib/juhlat";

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
  const nosto = nostettava(kalenteri);

  const d = await haeRunkoData(juhlatKokoelma(kalenteri, nosto));
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;

  /* Heron nappi: lähimmän ison juhlan visa (ensikävijä); palaava saa seuraavan pelaamattoman sivun järjestyksessä. */
  const paa = nosto ? paavisa(nosto) : null;
  const paaVisa = paa ? d.osiot.flatMap((o) => [...(o.b ? [o.b] : []), ...o.kortit]).find((v) => v.slug === paa) : null;
  if (paaVisa) d.suosituin = { id: paaVisa.id, nimi: paaVisa.nimi, href: paaVisa.href };

  /* Osion visat; yhteinen visa (Isän- ja äitienpäivä) on rungossa vain lähimmällä juhlalla, joten lista hakee slugilla. */
  const osionVisat = (slug: string) => d.osiot.filter((o) => o.slug === slug).flatMap((o) => [...(o.b ? [o.b] : []), ...o.kortit]);
  const kaikki = new Map(d.osiot.flatMap((o) => osionVisat(o.slug)).map((v) => [v.slug, v]));

  /* Joulukausi (1.12.–10.1.): joulun visat kokonaan auki, myös tapaninpäivän jälkeen, kun lähin juhla on jo uusivuosi. */
  const pelit = joulupelit(simPvm ?? helsinginPaiva().iso);
  const joulu = pelit ? osionVisat("joulu") : [];
  const lapsille = (v: { meta: string }) => v.meta.startsWith("Lapsille");
  const juhla: JuhlanVisat | null = joulu.length
    ? { slug: "joulu", otsikko: "Joulun visat", aikuiset: joulu.filter((v) => !lapsille(v)), lapset: joulu.filter(lapsille).sort((a, b) => a.meta.localeCompare(b.meta, "fi")), lastenOtsikko: "Lasten jouluvisat" }
    : null;

  const muut: ListanJuhla[] = kalenteri
    .filter((o) => o.slug !== juhla?.slug)
    .map((o) => {
      const omat = osionVisat(o.slug);
      const visat = omat.length ? omat : o.julkaistut.map((s) => kaikki.get(s)).filter((v) => v !== undefined);
      return { slug: o.slug, pvm: lyhyt(o.alku), nimi: o.nimi, visat };
    })
    .filter((j) => j.visat.length > 0);
  for (const v of osionVisat("ympari-vuoden")) muut.push({ slug: v.slug, pvm: "Aina", nimi: v.nimi, visat: [v] });

  /* Kausipelit ovat sivun alussa, eivät alareunan pelihyllyssä. Visapaketti on sivun omassa sisällössä. */
  d.pelit = d.pelit.filter((p) => !p.kausi);
  const runko = { ...d, paketti: null };
  const kohde = nosto ? nosto.alku + (nosto.kohde ?? 0) * 864e5 : 0;
  return (
    <KokoelmaRunko
      d={runko}
      heroLisa={nosto && <Juhlalaskuri paivia={paiviaValissa(kohde, tanaan)} ill={nosto.ill} pvm={pitka(kohde)} tervehdys={nosto.tervehdys ?? nosto.nimi} />}
      sisalto={<JuhlatSisalto d={d} pelit={pelit} juhla={juhla} muut={muut} muutOtsikko={juhla ? "Muut juhlat" : "Vuoden juhlat"} />}
    />
  );
}
