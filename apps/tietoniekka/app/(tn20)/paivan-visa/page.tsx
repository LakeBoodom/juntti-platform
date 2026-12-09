// PÄIVÄN VISA 2.0 — pelisivu /paivan-visa (toteutusbrief 9.12.2026, vaiheet 2–3).
// Päivä vaihtuu keskiyöllä Suomen aikaa. Esikatselussa (ei tuotannossa) ?pvm=YYYY-MM-DD avaa minkä tahansa päivän,
// myös luonnoksen. Tuotannossa sivu on 404, kunnes Heikki kytkee 2.0:n päälle (lib/tanaan/asetukset.ts PV2_TUOTANNOSSA).
// Jaettu tulos ?t=0–7 → jakokuvassa leima (app/og/paivan-visa).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { esikatselu } from "@/lib/esikatselu";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { helsinginPaiva } from "@/lib/aika";
import { haeLoppi, haePaiva, tanaanEsikatselu } from "@/lib/tanaan/data";
import { JULKAISIJA, TANAAN_POLKU, pv2Kaytossa } from "@/lib/tanaan/asetukset";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PaivanVisa from "@/components/tn20/tanaan/PaivanVisa";
import "@/components/tn20/tanaan/tanaan.css";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
type Haku = Record<string, string | string[] | undefined>;

/** Pelattava päivä: tänään, esikatselussa myös ?pvm=. Arkistopäivät julkisesti myöhemmin (Arkisto.dc.html). */
function paivaHausta(sp: Haku, tanaan: string) {
  const pyydetty = typeof sp.pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.pvm) ? sp.pvm : null;
  return tanaanEsikatselu() && pyydetty ? pyydetty : tanaan;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  if (!pv2Kaytossa()) return {};
  const sp = await searchParams;
  const pvm = paivaHausta(sp, helsinginPaiva().iso);
  const d = await haeLoppi(pvm);
  const t = typeof sp.t === "string" && /^[0-7]$/.test(sp.t) ? sp.t : null;
  const kuva = `/og/paivan-visa?pvm=${pvm}${t ? `&t=${t}` : ""}`;
  return {
    title: "Päivän visa – päivittäinen tietovisa",
    alternates: { canonical: TANAAN_POLKU },
    /* Esikatselu ei indeksoidu (preview-otsake), tuotannossa sivu indeksoidaan vasta kun 2.0 on päällä. */
    ...(d?.loppi.length
      ? jakoMeta({
          ...esikatselu({ nimi: "Päivän visa", muoto: "tietovisa", n: 7, koukku: /[.!?]$/.test(d.loppi[0]) ? d.loppi[0] : `${d.loppi[0]}.` }),
          url: jakoOsoite(TANAAN_POLKU, sp, ["pvm", "t"]),
          kuva,
        })
      : {}),
  };
}

export default async function PaivanVisaSivu({ searchParams }: Props) {
  if (!pv2Kaytossa()) notFound();
  const sp = await searchParams;
  const tanaan = helsinginPaiva().iso;
  const pvm = paivaHausta(sp, tanaan);
  const paiva = await haePaiva(pvm);

  if (!paiva) {
    return (
      <div className="tv" data-iho="kerma">
        <Pelipalkki peli="Päivän visa" iho="kerma" koti={{ href: "/", nimi: "Etusivu" }} />
        <main id="main" className="tv-tyhja">
          <h1>Tämän päivän visa ei ole vielä valmis.</h1>
          <Link className="tv-cta" href="/">Etusivulle</Link>
        </main>
      </div>
    );
  }

  return (
    <PaivanVisa
      paiva={paiva}
      julkaisija={JULKAISIJA}
      tanaan={tanaan}
      jakoPolku={pvm === tanaan ? TANAAN_POLKU : `${TANAAN_POLKU}?pvm=${pvm}`}
    />
  );
}
