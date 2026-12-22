// TIETONIEKKA 2.0 — ETUSIVU v5 (brief "Etusivun uusi rakenne", hyväksytty 28.10.2026; design Tietoniekka_Etusivu_v5).
// Osiot: Päivän pelit → Kerrostalokyttääjä-banneri (22.12.2026) → Tiesitkö? → Aikamatka-banneri (7.12.2026) → Pelaa aiheittain → Valitse peli → Promo 1 → Laura ja Mikko → Promo 2 →
// Tietoniekka lapsille → Visapaketit. Kaikki datasta (lib/etusivu5.ts), näkymä components/tn20/etusivu5/EtusivuV5.tsx.
// Korvasi 28.8.–27.10.2026 bannerisarjan (Juhlat, Tupla, Rajanaapurit, Kuvavisat, Luonto/Äänivisa, Suositut kokoelmat,
// Kuka on vanhin?, Päivän sankari, Kuntaliitos, juontajat, Uusimmat visat).
import { PaivaVahti } from "@/components/tn20/PaivaVahti";
import { brand } from "@/config/brand";
import { JsonLd, abs } from "@/lib/jsonLd";
import { haeEtusivu } from "@/lib/etusivu5";
import EtusivuV5 from "@/components/tn20/etusivu5/EtusivuV5";
import { AIKAMATKA_POLKU, aikamatkaNakyvissa } from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";
import { jakoMeta } from "@/lib/jakoMeta";
import { ETUSIVU_JAKO } from "@/lib/etusivu";
import type { Metadata } from "next";
import "./etusivu.css";
import "./etusivu-v5.css";

/* ISR 5 min. Keskiyön vaihto: PaivaVahti (app/api/etusivu-paiva). */
export const revalidate = 300;

/* Somejaon tekstit vain etusivulle (Heikki 8.12.2026). Hakutuloksen otsikko ja meta description tulevat
   (tn20)-layoutista ennallaan; muiden sivujen oletus-og (juurilayout) ei muutu. */
export const metadata: Metadata = jakoMeta({ ...ETUSIVU_JAKO, url: "/", kuva: "/og-image.png" });

/* Esikatselu (ei tuotannossa): ?sankari=YYYY-MM-DD näyttää toisen päivän synttärisankarin,
   ?pv=A|B|C Päivän visan koukkutilan suurimmalla sallitulla tekstillä (80 + 240 merkkiä),
   ?pv=uusi uuden Päivän visan kentät (Nro 1000, Tänään-chip, rytmirivi) korttisääntömittausta varten,
   ?kk=YYYY-MM-DD Päivän pelien kolmas paikka (viikkokierto) kuin olisi se päivä. */
const ESIKATSELU = process.env.VERCEL_ENV !== "production";
const MALLI_INTRO = {
  headline: "Kahdeksankymmentä merkkiä pitkä koukkuotsikko täyttää rivin aivan reunaan asti",
  text: "Kahdensadanneljänkymmenen merkin mittainen koukkuteksti vie laatasta kolme riviä työpöydällä ja näyttää tarkalleen kuinka korkeaksi laatta kasvaa silloin kun toimitus käyttää koko sallitun tilan viimeistä merkkiä myöten loppuun.",
};

export default async function Etusivu20({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = ESIKATSELU ? await searchParams : {};
  const sankari = ESIKATSELU && typeof sp.sankari === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.sankari) ? sp.sankari : null;
  const pvMalli = !ESIKATSELU ? undefined
    : sp.pv === "A" ? MALLI_INTRO : sp.pv === "C" ? { headline: null, text: MALLI_INTRO.text } : sp.pv === "B" ? null : undefined;
  const kkPaiva = ESIKATSELU && typeof sp.kk === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.kk) ? sp.kk : null;
  const d = await haeEtusivu({ sankariPaiva: sankari, pvMalli, pvUusi: ESIKATSELU && sp.pv === "uusi", kkPaiva });
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  /* Aikamatka-banneri vain, kun Aikamatka on näkyvissä; vuosiväli pelattavista vuosista. */
  const amVuodet = aikamatkaNakyvissa() ? await haeVuodet().catch(() => []) : [];
  const aikamatka = amVuodet.length
    ? { min: amVuodet[0].vuosi, max: amVuodet[amVuodet.length - 1].vuosi, href: AIKAMATKA_POLKU }
    : null;

  return (
    <main className="tn-es-page">
      {/* SEO 16.10.2026: etusivun WebPage, pääkuvana brändin jakokuva. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${abs("/")}#webpage`,
          url: abs("/"),
          name: `Tietovisat – ilmaisia tietovisoja | ${brand.name}`,
          inLanguage: "fi-FI",
          isPartOf: { "@id": `${abs("/")}#website` },
          about: { "@id": `${abs("/")}#organization` },
          primaryImageOfPage: { "@type": "ImageObject", url: abs("/og-image.png"), width: 1200, height: 630 },
          image: abs("/og-image.png"),
        }}
      />
      {/* H1 = sivuston nimi, näkymätön (design: logo navigaatiossa); "Päivän pelit" on H2. */}
      <h1 className="tn-es-sr-only">{brand.name} – suomalainen tietovisasivusto</h1>
      <PaivaVahti pvm={d.today.iso} />
      <EtusivuV5 d={d} aikamatka={aikamatka} />
    </main>
  );
}
