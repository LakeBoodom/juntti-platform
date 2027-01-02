// MIKÄ MAA? EUROVIISUT — /peli/mika-maa/euroviisut (Heikki 5.12.2026). Päivän maa tunnistetaan sen euroviisuhistoriasta.
// Sama pelinäkymä kuin Mikä maa? (VihjepeliClient + mikamaa.css), oma päivän maa, tallenne ja vihjeet.
//   ?kohde=x7k2  arvottu maa ("Arvo uusi maa"), ei vaikuta päivän tulokseen
// Paikka vain Euroviisut-kokoelmassa. Julkaistaan kokoelman kanssa: ennen sitä vain esikatselussa (euroviisutTila),
// ei hakukoneisiin eikä sivukarttaan.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { helsinginPaiva } from "@/lib/aika";
import { euroviisuKierros } from "@/lib/vihjepeli/data";
import { EV_PELI, EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import VihjepeliClient from "@/components/tn20/vihjepeli/VihjepeliClient";
import "../mikamaa.css";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

const KUVAUS = "Tunnista päivän maa sen euroviisuhistoriasta. Jokainen väärä arvaus avaa uuden vihjeen, ja etäisyys ja suunta kertovat, kuinka lähellä olit.";
const SIEMEN = /^[a-z0-9]{3,16}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const iso = helsinginPaiva().iso;
  const k = euroviisuKierros(iso, null);
  return {
    ...(EUROVIISUT_JULKAISTU ? {} : { robots: { index: false, follow: false } }),
    title: "Mikä maa? Euroviisut – tunnista maa sen viisuhistoriasta | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: EV_SIVU },
    ...jakoMeta({ ...esikatselu({ nimi: EV_PELI.nimi, muoto: "vihjepeli", koukku: k?.vihjeet[0] }), url: jakoOsoite(EV_SIVU, sp, ["tulos"]), kuva: `/og/sivu/mika-maa-euroviisut?p=${iso}` }),
  };
}

export default async function MikaMaaEuroviisutSivu({ searchParams }: Props) {
  if (!(await euroviisutTila()).auki) notFound();
  const sp = await searchParams;
  const siemen = typeof sp.kohde === "string" && SIEMEN.test(sp.kohde) ? sp.kohde : null;
  const k = euroviisuKierros(helsinginPaiva().iso, siemen);
  return (
    <>
      <JsonLd data={peliLd({ name: EV_PELI.nimi, url: EV_SIVU, description: KUVAUS })} />
      {k ? (
        <VihjepeliClient k={k} peli={EV_PELI} alkuArvaus={siemen && typeof sp.valinta === "string" && k.kohteet.some((m) => m.id === sp.valinta) ? sp.valinta : null} seuraava={<SeuraavaPeli peli="kartta:mika-maa-euroviisut" ei={k.oikea.id} />} jatko={<PelinJalkeen peli="kartta:mika-maa-euroviisut" />} />
      ) : (
        <div className="mm">
          <div className="mm-main">
            <div className="mm-virhe" role="alert">
              <b>Päivän maata ei saatu haettua.</b>
              <span>Kokeile hetken päästä uudelleen.</span>
              <a href={EV_PELI.koti.href}>← {EV_PELI.koti.nimi}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
