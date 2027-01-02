// KELIKAMERA – ARVAA PAIKKA /peli/kelikamera (CC-brief 11.12.2026). Uusi kelikameran kuva tiistaisin ja torstaisin, sama kaikille (Helsingin päivä).
// Kuva otetaan julkaisua edeltävinä päivinä klo 12.30, paras jää (cron /api/kelikamera/kuvaa) ja tallennetaan omaksi kopioksi Storageen.
// Tuotannossa ?pvm= avaa jaetun tai arkiston kameran (mikä tahansa julkaistu, jo vaihtunut päivä; Kelikamera 1.6), muuten uusimman.
// Jakokortti (1.6): og:url = kierroksen oma linkki ?pvm=, og:image = /og/kelikamera/<päivä> (päivän oikea kuva).
// Esikatselussa ?pvm=YYYY-MM-DD näyttää minkä tahansa päivän ja ?nyt=2026-12-31 näyttää sivun kuin olisi se päivä (palvelinrooli).

import { Suspense } from "react";
import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { helsinginPaiva } from "@/lib/aika";
import { kelikameraArkisto, kelikameraKierros, kkEsikatselu } from "@/lib/kelikamera/data";
import {
  jaettuKierros, kierrosLinkki, seuraavaKameraTeksti, KK_15_KIERROS, KK_JULKAISU, KK_KOTI, KK_NIMI, KK_OG_KUVAUS, KK_SEO_KUVAUS, KK_SEO_OTSIKKO, KK_SIVU,
} from "@/lib/kelikamera/kelikamera";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import KelikameraAla from "@/components/tn20/kelikamera/KelikameraAla";
import KelikameraClient from "@/components/tn20/kelikamera/KelikameraClient";
import "../mika-maa/mikamaa.css";
import "./kelikamera.css";

export const dynamic = "force-dynamic";

const PVM = /^\d{4}-\d{2}-\d{2}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const pvmArvo = (v: string | string[] | undefined) => (typeof v === "string" && PVM.test(v) ? v : null);
const jakoTunnus = (v: string | string[] | undefined) => (typeof v === "string" && /^[a-z0-9]{4,16}$/i.test(v) ? v : null);
/* 1.5:n päivättömät jakolinkit (?j= ilman ?pvm=) → avauskierros, ks. KK_15_KIERROS. */
const kierrosPvm = (sp: Record<string, string | string[] | undefined>) => pvmArvo(sp.pvm) ?? (jakoTunnus(sp.j) ? KK_15_KIERROS : null);

function paiva(sp: Record<string, string | string[] | undefined>): { iso: string; tanaan: string; vanha: boolean; esikatselu: boolean } {
  const p = kierrosPvm(sp);
  const nyt = kkEsikatselu() ? pvmArvo(sp.nyt) : null;
  const tanaan = nyt ?? helsinginPaiva().iso;
  if (p && jaettuKierros(p, tanaan)) return { iso: p, tanaan, vanha: true, esikatselu: !!nyt };
  const esiPvm = kkEsikatselu() && !nyt ? pvmArvo(sp.pvm) : null;
  if (esiPvm) return { iso: esiPvm, tanaan: esiPvm, vanha: false, esikatselu: true };
  return { iso: tanaan, tanaan, vanha: false, esikatselu: !!nyt };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const { iso, esikatselu: esi } = paiva(sp);
  /* Kierroksen oma kuva ja linkki vain julkaistusta kamerasta (RLS + päivän tarkistus): tuleva kamera ei vuoda. */
  const k = helsinginPaiva().iso >= KK_JULKAISU || kkEsikatselu() ? await kelikameraKierros(iso, esi) : null;
  const j = jakoTunnus(sp.j) ? `&j=${sp.j}` : "";
  return {
    ...(helsinginPaiva().iso < KK_JULKAISU ? { robots: { index: false, follow: false } } : {}),
    title: { absolute: `${KK_SEO_OTSIKKO} | Tietoniekka` },
    description: KK_SEO_KUVAUS,
    alternates: { canonical: KK_SIVU },
    /* Jakokortissa päivän kuva peitettynä kuten pelissä, ei paikkaa eikä tulosta (Heikki 17.12.2026). */
    ...jakoMeta({
      title: KK_SEO_OTSIKKO,
      description: KK_OG_KUVAUS,
      url: k ? `${kierrosLinkki(k.iso)}${j}` : KK_SIVU,
      kuva: k ? `/og/kelikamera/${k.iso}` : "/og/sivu/kelikamera",
    }),
  };
}

export default async function KelikameraSivu({ searchParams }: Props) {
  const sp = await searchParams, { iso, tanaan, vanha, esikatselu: esi } = paiva(sp);
  const [k, arkisto] = await Promise.all([kelikameraKierros(iso, esi), kelikameraArkisto(tanaan, esi)]);
  return (
    <>
      <JsonLd data={peliLd({ name: KK_NIMI, url: KK_SIVU, description: KK_SEO_KUVAUS })} />
      {k ? (
        <KelikameraClient k={vanha ? { ...k, vanha } : k} arkisto={arkisto} esikatselu={kkEsikatselu()} seuraavaKamera={seuraavaKameraTeksti(tanaan)}
          alkuValinta={k.paikat.find((x) => x.nimi === sp.valinta)?.nimi ?? null} seuraavaPeli={<SeuraavaPeli peli="kartta:kelikamera" kierros={k.iso} />} ala={<Suspense fallback={null}><KelikameraAla kaupunkivisa={k.oikea.kaupunkivisa?.href ?? null} /></Suspense>} key={k.iso} />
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
