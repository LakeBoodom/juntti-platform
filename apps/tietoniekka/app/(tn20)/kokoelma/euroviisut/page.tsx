// /kokoelma/euroviisut — kokoelma pelkästä asetuksesta (lib/kokoelmat/euroviisut.ts). Tuotannossa 404,
// kunnes julkaistuja visoja on ≥ 3; esikatselussa näkyy aina (runko vaihe 2, 19.10.2026).
// Pelimuotojen bannerit (Heikki 8.12.2026, CD "Euroviisuhub – pelimuotojen bannerit"): hero on rungon tavallinen
// (yläotsikko, h1, intro, Aloita visa), Mikä maa? omana korttina heti sen alla (Heikki 24.12.2026), pelikaistalle Kaksi totta (päivän kortti), Kumpi? (päivän kysymys) ja Järjestä (pakat suoraan).
import "../../runko.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta } from "@/lib/jakoMeta";
import KokoelmaRunko from "@/components/tn20/runko/KokoelmaRunko";
import Euroviisulaskuri from "@/components/tn20/runko/Euroviisulaskuri";
import { PeliPromo, JarjestaBanneri, KaksiTottaBanneri, KumpiBanneri, Pelibannerit } from "@/components/tn20/pelibannerit/Pelibannerit";
import { haeRunkoData } from "@/lib/kokoelmat/data";
import { EUROVIISUT } from "@/lib/kokoelmat/euroviisut";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import { helsinginPaiva } from "@/lib/aika";
import { paivanKortti } from "@/lib/kaksitotta/arvonta";
import { KT_NIMI, ktTeema } from "@/lib/kaksitotta/teemat";
import { nostoKysymys } from "@/lib/kumpi/sivu";
import { teemaSlugilla } from "@/lib/kumpi/teemat";
import { NAKYVAT } from "@/lib/jarjesta/pakat";
import { aloitaHref, hubPakka } from "@/lib/jarjesta/hub";
import { EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import { ARVAUKSIA } from "@/lib/vihjepeli/tyypit";
import AlypelitNosto from "@/components/tn20/alypelit/AlypelitNosto";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";
const esikatselu = () => process.env.VERCEL_ENV !== "production";

const LUKUSANAT = ["Nolla", "Yksi", "Kaksi", "Kolme", "Neljä", "Viisi", "Kuusi", "Seitsemän", "Kahdeksan", "Yhdeksän", "Kymmenen"];

export async function generateMetadata(): Promise<Metadata> {
  const title = "Euroviisut – tietovisat Suomen viisutaipaleesta ja UMK:sta";
  const canonical = `${SITE_URL}/kokoelma/euroviisut`;
  return {
    title,
    description: EUROVIISUT.ingress,
    alternates: { canonical },
    robots: esikatselu() ? { index: false } : undefined,
    ...jakoMeta({ title, description: EUROVIISUT.ingress, url: canonical, kuva: "/og-image.png" }),
  };
}

export default async function EuroviisutSivu() {
  /* Tuotannossa 404, kunnes julkaistuja visoja on ≥ 3; esikatselussa auki ja luonnokset mukana. */
  if (!(await euroviisutTila()).auki) notFound();
  const d = await haeRunkoData(EUROVIISUT);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;

  const iso = helsinginPaiva().iso;
  const kt = ktTeema("euroviisut");
  const ktKortti = kt ? paivanKortti(kt.data, kt.slug, iso) : null;
  const kumpiTeema = teemaSlugilla("euroviisut");
  const kumpi = kumpiTeema ? await nostoKysymys(kumpiTeema, iso) : null;
  const pakat = NAKYVAT.filter((p) => p.collection.slug === "euroviisut").map(hubPakka);

  const bannerit = (
    <>
    <Pelibannerit>
      {kt && ktKortti && (
        <KaksiTottaBanneri
          peli={KT_NIMI}
          nimi={ktKortti.nimi}
          tarkenne={ktKortti.tarkenne}
          vaitteet={ktKortti.vaitteet.map((v) => v.teksti)}
          href={(n) => `/peli/kaksi-totta/${kt.slug}?kortti=${encodeURIComponent(ktKortti.faktaId)}&valinta=${n}`}
          kierrosHref={`/peli/kaksi-totta/${kt.slug}`}
        />
      )}
      {kumpi && (
        <KumpiBanneri
          peli="Kumpi?"
          kysymys={kumpi.q.osat}
          vaihtoehdot={[kumpi.q.vaihtoehdot[0].nimi, kumpi.q.vaihtoehdot[1].nimi]}
          href={(n) => `/kumpi/euroviisut?sarja=${encodeURIComponent(kumpi.siemen)}&valinta=${n}`}
          kierrosHref="/kumpi/euroviisut"
          kuva="/20/kumpi/studio-800.webp"
        />
      )}
      {pakat.length > 0 && (
        <JarjestaBanneri
          peli="Järjestä"
          otsikko="Laita viisuhistoria järjestykseen"
          pakat={pakat.map((p) => ({ slug: p.slug, nimi: p.nimi, kuva: p.kuva, href: aloitaHref(p) }))}
        />
      )}
    </Pelibannerit>
    {/* Älypelit 1.0 -pilotti (18.12.2026): vanha Järjestä-banneri jää rinnalle varalle. */}
    <AlypelitNosto peli="etsi-virhe" aihe="suomen-euroviisut" kokoelma="euroviisut" entry="kokoelma:euroviisut:pelikortti" />
    </>
  );

  return (
    <KokoelmaRunko
      d={d}
      heroLisa={<Euroviisulaskuri />}
      heronAlle={
        <PeliPromo
          href={EV_SIVU}
          kuvake="/20/mika-maa/tunnus.webp"
          peli="Mikä maa?"
          entry="kokoelma:euroviisut:pelikortti"
          otsikko="Ja 12 pistettä menee…"
          rivi={`Tunnista vihjeistä, mikä euroviisumaa on kyseessä. ${LUKUSANAT[ARVAUKSIA] ?? ARVAUKSIA} yritystä.`}
          cta="Arvaa maa"
        />
      }
      pelitSisalto={bannerit}
    />
  );
}
