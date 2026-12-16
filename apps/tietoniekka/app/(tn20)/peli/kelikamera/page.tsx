// KELIKAMERA – ARVAA PAIKKA /peli/kelikamera (CC-brief 11.12.2026). Uusi kelikameran kuva tiistaisin ja torstaisin, sama kaikille (Helsingin päivä).
// Kuva otetaan julkaisua edeltävinä päivinä klo 12.30, paras jää (cron /api/kelikamera/kuvaa) ja tallennetaan omaksi kopioksi Storageen.
// Tuotannossa ?pvm= avaa arkiston kameran (kahdeksan edellistä, 31.12.2026 alkaen), muuten uusimman.
// Esikatselussa ?pvm=YYYY-MM-DD näyttää minkä tahansa päivän ja ?nyt=2026-12-31 näyttää sivun kuin olisi se päivä (palvelinrooli).

import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { helsinginPaiva } from "@/lib/aika";
import { kelikameraArkisto, kelikameraKierros, kkEsikatselu } from "@/lib/kelikamera/data";
import { arkistossa, seuraavaKameraTeksti, KK_JULKAISU, KK_KOTI, KK_NIMI, KK_SIVU } from "@/lib/kelikamera/kelikamera";
import KelikameraClient from "@/components/tn20/kelikamera/KelikameraClient";
import "../mika-maa/mikamaa.css";
import "./kelikamera.css";

export const dynamic = "force-dynamic";

const KUVAUS = "Kelikameran kuva jostain päin Suomea. Arvaa kunta kolmella yrityksellä: avaa vihjeitä pisteitä vastaan, väärä arvaus kertoo suunnan ja matkan.";
const PVM = /^\d{4}-\d{2}-\d{2}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const pvmArvo = (v: string | string[] | undefined) => (typeof v === "string" && PVM.test(v) ? v : null);

function paiva(sp: Record<string, string | string[] | undefined>): { iso: string; tanaan: string; vanha: boolean; esikatselu: boolean } {
  const p = pvmArvo(sp.pvm);
  const nyt = kkEsikatselu() ? pvmArvo(sp.nyt) : null;
  const tanaan = nyt ?? helsinginPaiva().iso;
  if (p && arkistossa(p, tanaan)) return { iso: p, tanaan, vanha: true, esikatselu: !!nyt };
  if (kkEsikatselu() && p && !nyt) return { iso: p, tanaan: p, vanha: false, esikatselu: true };
  return { iso: tanaan, tanaan, vanha: false, esikatselu: !!nyt };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const iso = helsinginPaiva().iso;
  return {
    ...(iso < KK_JULKAISU ? { robots: { index: false, follow: false } } : {}),
    title: "Kelikamera – arvaa paikka tiekameran kuvasta | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: KK_SIVU },
    /* Jakokortti ei näytä pelin kuvaa eikä paikkaa (brief: jako ei paljasta paikkaa). */
    ...jakoMeta({ ...esikatselu({ nimi: KK_NIMI, muoto: "vihjepeli", lause: "Arvaa, missä päin Suomea kelikameran kuva on otettu." }), url: jakoOsoite(KK_SIVU, sp, paiva(sp).vanha ? ["pvm", "tulos"] : ["tulos"]), kuva: "/og/sivu/kelikamera" }),
  };
}

export default async function KelikameraSivu({ searchParams }: Props) {
  const { iso, tanaan, vanha, esikatselu: esi } = paiva(await searchParams);
  const [k, arkisto] = await Promise.all([kelikameraKierros(iso, esi), kelikameraArkisto(tanaan, esi)]);
  return (
    <>
      <JsonLd data={peliLd({ name: KK_NIMI, url: KK_SIVU, description: KUVAUS })} />
      {k ? (
        <KelikameraClient k={vanha ? { ...k, vanha } : k} arkisto={arkisto} esikatselu={kkEsikatselu()} seuraavaKamera={seuraavaKameraTeksti(tanaan)} key={k.iso} />
      ) : (
        <div className="mm">
          <div className="mm-main">
            <div className="mm-virhe" role="alert">
              <b>Kuvaa ei saatu haettua.</b>
              <span>Kokeile hetken päästä uudelleen.</span>
              <a href={KK_KOTI.href}>← {KK_KOTI.nimi}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
