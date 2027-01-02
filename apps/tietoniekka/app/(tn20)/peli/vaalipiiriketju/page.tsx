// VAALIPIIRIKETJU — päivän peli /peli/vaalipiiriketju (toteutusbrief 5.10.2026 §3, CD-pelinäkymä).
// Sama ketju kaikille tänään (siemen = Helsingin päivä). Kierros arvotaan palvelimella
// (lib/vaalipiiriketju/data.ts, data välimuistissa 1 h); "jo pelattu" -tila on selaimessa.
//   /peli/vaalipiiriketju              päivän ketju
//   /peli/vaalipiiriketju?ketju=x7k2   harjoitusketju ("Pelaa uusi ketju"), ei vaikuta päivän tulokseen

import { pelinKoti } from "@/lib/peliperheet";
import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { jarjestaKaveri } from "@/lib/kaveri";
import { esikatselu } from "@/lib/esikatselu";
import { helsinginPaiva } from "@/lib/aika";
import { VPK_JAKONIMI, VPK_KOUKKU, VPK_JARJESTETTAVIA, VPK_NIMI, VPK_SIVU } from "@/lib/vaalipiiriketju";
import { harjoitusKierros, paivanKierros } from "@/lib/vaalipiiriketju/data";
import VpkClient from "@/components/tn20/vaalipiiriketju/VpkClient";
import "./vaalipiiriketju.css";
import { koukkuTeksti } from "@/lib/koukku";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import { reittiValinta } from "@/lib/seuraavapeli/osoite";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

const KUVAUS = "Järjestä kahdeksan kansanedustajaa ketjuksi niin, että jokaisen vaalipiiri rajautuu edellisen vaalipiiriin. Uusi ketju joka päivä.";

/* Jaettu tulos (?tulos=n-6, 23.10.2026): og-kuvaus tuloksesta, og:url = jaettu linkki; canonical parametriton. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: "Vaalipiiriketju – päivän peli kansanedustajista ja vaalipiireistä | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: VPK_SIVU },
    /* Esikatselukortti (v4 §4): sama kortti pelille ja tulokselle. */
    ...jakoMeta({ ...esikatselu({ nimi: VPK_JAKONIMI, muoto: "vaalipiiriketju", koukku: koukkuTeksti(VPK_KOUKKU) }), url: jakoOsoite(VPK_SIVU, sp, ["tulos", "pv"]), kuva: "/og/sivu/vaalipiiriketju" }),
  };
}

const KOTI = pelinKoti("vaalipiiriketju");
/* Kartan rajojen lisenssi (Tilastokeskus, CC BY 4.0) on sivulla /kuvien-lahteet (kuvalähdebrief 17.11.2026). */
const LAHDE = "Kansanedustajat: eduskunnan avoin data (istuvat kansanedustajat).";

const SIEMEN = /^[a-z0-9]{3,16}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function VaalipiiriketjuSivu({ searchParams }: Props) {
  const sp = await searchParams;
  const ketju = typeof sp.ketju === "string" && SIEMEN.test(sp.ketju) ? sp.ketju : null;
  const iso = helsinginPaiva().iso;
  const k = ketju ? await harjoitusKierros(iso, ketju) : await paivanKierros(iso);
  /* Haastetun polku (v4 §5): kaverin tulos vain saman päivän ketjusta (?tulos=n-6&pv=YYYY-MM-DD). */
  const kt = !ketju && sp.pv === iso ? jaettuTulos(sp.tulos) : null;
  const kaveri = kt && kt.kaikki === VPK_JARJESTETTAVIA ? jarjestaKaveri(kt, "Järjestä samat kuusi kansanedustajaa") : null;
  return (
    <>
      <JsonLd data={peliLd({ name: VPK_NIMI, url: VPK_SIVU, description: KUVAUS })} />
      {k ? (
        <VpkClient k={k} lahde={LAHDE} kaveri={kaveri} alkuValinta={reittiValinta(sp)} seuraavaPeli={<SeuraavaPeli peli="kartta:vaalipiiriketju" />} jatko={<PelinJalkeen peli="kartta:vaalipiiriketju" />} />
      ) : (
        <div className="vpk">
          <div className="vpk-virhe" role="alert">
            <b>Päivän ketjua ei saatu haettua.</b>
            <span>Kokeile hetken päästä uudelleen.</span>
            <a href={KOTI.href}>← {KOTI.nimi}</a>
          </div>
        </div>
      )}
    </>
  );
}
