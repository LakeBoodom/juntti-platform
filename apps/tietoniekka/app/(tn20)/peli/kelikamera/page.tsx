// KELIKAMERA – ARVAA PAIKKA /peli/kelikamera (CC-brief 11.12.2026). Päivän kelikameran kuva, sama kaikille (Helsingin päivä).
// Kuva otetaan edellisenä päivänä klo 12.30 (cron /api/kelikamera/kuvaa) ja tallennetaan omaksi kopioksi Storageen.
// Esikatselussa ?pvm=YYYY-MM-DD näyttää tulevan päivän (palvelinrooli), tuotannossa vain kuluva päivä.

import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { helsinginPaiva } from "@/lib/aika";
import { kelikameraKierros, kkEsikatselu } from "@/lib/kelikamera/data";
import { KK_JULKAISU, KK_KOTI, KK_NIMI, KK_SIVU } from "@/lib/kelikamera/kelikamera";
import KelikameraClient from "@/components/tn20/kelikamera/KelikameraClient";
import "../mika-maa/mikamaa.css";
import "./kelikamera.css";

export const dynamic = "force-dynamic";

const KUVAUS = "Päivän kelikameran kuva jostain päin Suomea. Arvaa kunta kuudella yrityksellä: jokainen väärä vastaus avaa vihjeen ja kertoo etäisyyden.";
const PVM = /^\d{4}-\d{2}-\d{2}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function paiva(sp: Record<string, string | string[] | undefined>): { iso: string; esikatselu: boolean } {
  const p = sp.pvm;
  if (kkEsikatselu() && typeof p === "string" && PVM.test(p)) return { iso: p, esikatselu: true };
  return { iso: helsinginPaiva().iso, esikatselu: false };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const iso = helsinginPaiva().iso;
  return {
    ...(iso < KK_JULKAISU ? { robots: { index: false, follow: false } } : {}),
    title: "Kelikamera – arvaa paikka tiekameran kuvasta | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: KK_SIVU },
    /* Jakokortti ei näytä päivän kuvaa eikä paikkaa (brief: jako ei paljasta paikkaa). */
    ...jakoMeta({ ...esikatselu({ nimi: KK_NIMI, muoto: "vihjepeli", lause: "Arvaa, missä päin Suomea päivän kelikameran kuva on otettu." }), url: jakoOsoite(KK_SIVU, sp, ["tulos"]), kuva: "/og/sivu/kelikamera" }),
  };
}

export default async function KelikameraSivu({ searchParams }: Props) {
  const { iso, esikatselu: esi } = paiva(await searchParams);
  const k = await kelikameraKierros(iso, esi);
  return (
    <>
      <JsonLd data={peliLd({ name: KK_NIMI, url: KK_SIVU, description: KUVAUS })} />
      {k ? (
        <KelikameraClient k={k} key={k.iso} />
      ) : (
        <div className="mm">
          <div className="mm-main">
            <div className="mm-virhe" role="alert">
              <b>Päivän kuvaa ei saatu haettua.</b>
              <span>Kokeile hetken päästä uudelleen.</span>
              <a href={KK_KOTI.href}>← {KK_KOTI.nimi}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
