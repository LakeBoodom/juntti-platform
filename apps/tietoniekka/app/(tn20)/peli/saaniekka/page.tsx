// SÄÄNIEKKA /peli/saaniekka (toimeksianto 13.–14.12.2026). Päivän sää kartalla: kuusi tehtävää Ilmatieteen laitoksen
// havainnoista klo 5 ja klo 18, julkaisu klo 5.30 ja 18.30 (lib/saaniekka/data.ts). Uusin kierros avautuu ensin.
// Esikatselussa ?nyt=2026-12-14T06:00 näyttää sivun kuin olisi se hetki (Suomen aikaa).

import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { saaniekkaKierrokset, snEsikatselu } from "@/lib/saaniekka/data";
import { helsinginPvm, helsinki, SN_KOTI, SN_NIMI, SN_SIVU } from "@/lib/saaniekka/saa";
import SaaniekkaClient from "@/components/tn20/saaniekka/SaaniekkaClient";
import "./saaniekka.css";

export const dynamic = "force-dynamic";

const KUVAUS = "Missä Suomessa oli tänään kylmintä, tuulisinta tai sateisinta? Valitse asema kartalta ja näe heti, mitä mitattiin. Uusi kierros joka aamu ja ilta.";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function hetki(v: string | string[] | undefined): number {
  const m = snEsikatselu() && typeof v === "string" ? v.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/) : null;
  return m ? Math.min(Date.now(), helsinki(m[1], Number(m[2]), Number(m[3]))) : Date.now();
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return {
    title: "Sääniekka – päivän sää kartalla | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: SN_SIVU },
    ...jakoMeta({ ...esikatselu({ nimi: SN_NIMI, muoto: "saaniekka" }), url: jakoOsoite(SN_SIVU, await searchParams, []), kuva: "/og/sivu/saaniekka" }),
  };
}

export default async function SaaniekkaSivu({ searchParams }: Props) {
  const ms = hetki((await searchParams).nyt);
  const kierrokset = await saaniekkaKierrokset(ms);
  return (
    <>
      <JsonLd data={peliLd({ name: SN_NIMI, url: SN_SIVU, description: KUVAUS })} />
      {kierrokset.length ? (
        <SaaniekkaClient kierrokset={kierrokset} tanaan={helsinginPvm(ms)} />
      ) : (
        <div className="sn" data-iho="tumma">
          <main className="sn-main">
            <div className="sn-kortti sn-uutinen" role="alert">
              <b>Säähavaintoja ei saatu haettua.</b>
              <p>Kokeile hetken päästä uudelleen.</p>
              <a href={SN_KOTI.href}>← {SN_KOTI.nimi}</a>
            </div>
          </main>
        </div>
      )}
    </>
  );
}
