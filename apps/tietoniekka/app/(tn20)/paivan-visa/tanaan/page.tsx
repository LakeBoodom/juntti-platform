// PÄIVÄN VISA 2.0 — pelisivu (toteutusbrief 9.12.2026, vaihe 2: testivaihe esikatselussa).
// Päivä vaihtuu keskiyöllä Suomen aikaa. Esikatselussa (ei tuotannossa) ?pvm=YYYY-MM-DD avaa minkä tahansa päivän,
// myös luonnoksen. Noindex; nykyinen Päivän visa pysyy tuotannossa, kunnes 2.0 otetaan käyttöön (vaihe 3).
import type { Metadata } from "next";
import Link from "next/link";
import { helsinginPaiva } from "@/lib/aika";
import { haePaiva, tanaanEsikatselu } from "@/lib/tanaan/data";
import { JULKAISIJA, TANAAN_POLKU } from "@/lib/tanaan/asetukset";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PaivanVisa from "@/components/tn20/tanaan/PaivanVisa";
import "@/components/tn20/tanaan/tanaan.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Päivän visa",
  robots: { index: false, follow: false },
  alternates: { canonical: TANAAN_POLKU },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PaivanVisaSivu({ searchParams }: Props) {
  const sp = await searchParams;
  const tanaan = helsinginPaiva().iso;
  const pyydetty = typeof sp.pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.pvm) ? sp.pvm : null;
  const pvm = tanaanEsikatselu() && pyydetty ? pyydetty : tanaan;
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
