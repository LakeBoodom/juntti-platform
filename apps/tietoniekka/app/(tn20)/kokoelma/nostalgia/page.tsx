// /kokoelma/nostalgia — Muistojen Suomi (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu ja visojen kuvat").
// Kokoelma pelkästä asetuksesta (lib/kokoelmat/nostalgia.ts): visat nostalgia-tagista, osiot visan oman kokoelman mukaan.
// Tuotannossa 404, kunnes Heikki julkaisee (lib/nostalgiaJulkaisu.ts); esikatselussa auki ja luonnokset pelattavissa.
// Pelit Euroviisut-sivun mallilla: heron kuvaan Aikamatka-promo (päivän vuosi 1960–2005; Mikä vuosi? -peliä ei ole),
// pelikaistalle Kumpi? Nostalgia (päivän kysymys) ja Järjestä (nostalgiapakat). Kaksi totta lisätään, kun toimitus on
// toimittanut nostalgian tähtien kortit.
import "../../runko.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta } from "@/lib/jakoMeta";
import KokoelmaRunko from "@/components/tn20/runko/KokoelmaRunko";
import { HeroPeliPromo, JarjestaBanneri, KumpiBanneri, Pelibannerit } from "@/components/tn20/pelibannerit/Pelibannerit";
import { haeRunkoData } from "@/lib/kokoelmat/data";
import { NOSTALGIA } from "@/lib/kokoelmat/nostalgia";
import { nostalgiaNakyvissa } from "@/lib/nostalgiaJulkaisu";
import { NOSTALGIA_ALKU, NOSTALGIA_LOPPU } from "@/lib/nostalgiaPelit";
import { helsinginPaiva } from "@/lib/aika";
import { nostoKysymys } from "@/lib/kumpi/sivu";
import { teemaNakyvissa, teemaSlugilla } from "@/lib/kumpi/teemat";
import { NAKYVAT } from "@/lib/jarjesta/pakat";
import { aloitaHref, hubPakka } from "@/lib/jarjesta/hub";
import { haeVuodet } from "@/lib/aikamatkaKortit";
import { vuosiPolku, vuosikymmen } from "@/lib/aikamatka";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";
const esikatselu = () => process.env.VERCEL_ENV !== "production";

const SEO_TITLE = "Nostalgia – Muistojen Suomi, tietovisat ja pelit";
const KUVAUS = "Muistatko 80- ja 90-luvun Suomen? Tietovisoja vanhoista tv-sarjoista, mainoksista, herkuista, musiikista ja kadonneesta arjesta.";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = `${SITE_URL}/kokoelma/nostalgia`;
  return {
    title: { absolute: SEO_TITLE },
    description: KUVAUS,
    alternates: { canonical },
    robots: esikatselu() ? { index: false } : undefined,
    ...jakoMeta({ title: SEO_TITLE, description: KUVAUS, url: canonical, kuva: "/og-image.png" }),
  };
}

/** Päivän Aikamatka-vuosi 1960–2005: sama kaikille saman päivän aikana (Suomen aika), vaihtuu päivittäin. */
function paivanVuosi<T extends { vuosi: number }>(vuodet: T[], iso: string): T | null {
  const ehdokkaat = vuodet.filter((v) => v.vuosi >= NOSTALGIA_ALKU && v.vuosi <= NOSTALGIA_LOPPU);
  if (!ehdokkaat.length) return null;
  const paiva = Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
  /* Askel 17 (alkuluku): peräkkäiset päivät hyppäävät eri vuosikymmenille. */
  return ehdokkaat[(paiva * 17) % ehdokkaat.length];
}

export default async function NostalgiaSivu() {
  if (!nostalgiaNakyvissa()) notFound();
  const d = await haeRunkoData(NOSTALGIA);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;

  const iso = helsinginPaiva().iso;
  const [vuodet, kumpi] = await Promise.all([
    haeVuodet(),
    (async () => {
      const t = teemaSlugilla("nostalgia");
      return t && teemaNakyvissa(t) ? nostoKysymys(t, iso) : null;
    })(),
  ]);
  const vuosi = paivanVuosi(vuodet, iso);
  const pakat = NAKYVAT.filter((p) => p.collection.slug === "nostalgia").map(hubPakka);

  const bannerit = (
    <Pelibannerit>
      {kumpi && (
        <KumpiBanneri
          peli="Kumpi?"
          kysymys={kumpi.q.osat}
          vaihtoehdot={[kumpi.q.vaihtoehdot[0].nimi, kumpi.q.vaihtoehdot[1].nimi]}
          href={(n) => `/kumpi/nostalgia?sarja=${encodeURIComponent(kumpi.siemen)}&valinta=${n}`}
          kierrosHref="/kumpi/nostalgia"
          kuva="/20/kumpi/studio-800.webp"
        />
      )}
      {pakat.length > 0 && (
        <JarjestaBanneri
          peli="Järjestä"
          otsikko="Laita muistot aikajärjestykseen"
          pakat={pakat.map((p) => ({ slug: p.slug, nimi: p.nimi, kuva: p.kuva, href: aloitaHref(p) }))}
        />
      )}
    </Pelibannerit>
  );

  return (
    <KokoelmaRunko
      d={d}
      heroPromo={
        vuosi ? (
          <HeroPeliPromo
            href={vuosiPolku(vuosi.vuosi)}
            kuvake={`/20/aikamatka/vuosikymmenet/${vuosikymmen(vuosi.vuosi)}-640.webp`}
            peli="Aikamatka"
            otsikko={`Takaisin vuoteen ${vuosi.vuosi}`}
            rivi={`${vuosi.kysymyksia} kysymystä vuoden ${vuosi.vuosi} Suomesta ja maailmasta.`}
            cta="Lähde aikamatkalle"
          />
        ) : undefined
      }
      pelitSisalto={bannerit}
    />
  );
}
