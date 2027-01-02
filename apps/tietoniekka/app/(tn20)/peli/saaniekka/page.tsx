// SÄÄNIEKKA /peli/saaniekka (toimeksianto 13.–14.12.2026). Päivän sää kartalla: kuusi tehtävää Ilmatieteen laitoksen
// havainnoista klo 5 ja klo 18, julkaisu klo 5.30 ja 18.30 (lib/saaniekka/data.ts). Uusin kierros avautuu ensin.
// Esikatselussa ?nyt=2026-12-14T06:00 näyttää sivun kuin olisi se hetki (Suomen aikaa).

import { Suspense } from "react";
import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { haasterivi, type KaverinTulos } from "@/lib/kaveri";
import { haasteKierros, saaniekkaKierrokset } from "@/lib/saaniekka/data";
import { hetki } from "@/lib/saaniekka/hetki";
import { helsinginPvm, lueTunnus, SN_KOTI, SN_MAX, SN_NIMI, SN_SIVU, tunnus } from "@/lib/saaniekka/saa";
import SaaniekkaClient from "@/components/tn20/saaniekka/SaaniekkaClient";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import SaaAla from "@/components/tn20/saaniekka/SaaAla";
import "./saaniekka.css";

export const dynamic = "force-dynamic";

const KUVAUS = "Missä Suomessa oli tänään kylmintä, tuulisinta tai sateisinta? Valitse asema kartalta ja näe heti, mitä mitattiin. Uusi kierros joka aamu ja ilta.";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return {
    title: "Päivän sääpeli – arvaa kartalta | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: SN_SIVU },
    ...jakoMeta({ ...esikatselu({ nimi: SN_NIMI, muoto: "saaniekka" }), url: jakoOsoite(SN_SIVU, await searchParams, ["kierros", "tulos"]), kuva: "/og/sivu/saaniekka" }),
  };
}

export default async function SaaniekkaSivu({ searchParams }: Props) {
  const sp = await searchParams, ms = hetki(sp.nyt);
  const uusimmat = await saaniekkaKierrokset(ms);
  /* Haastelinkki ?kierros=2026-12-14-aamu&tulos=418: sama kierros avautuu ensin, vaikka uudempi olisi jo julkaistu. */
  const pyydetty = lueTunnus(sp.kierros);
  const haaste = pyydetty ? uusimmat.find((k) => k.pvm === pyydetty[0] && k.slotti === pyydetty[1]) ?? (await haasteKierros(...pyydetty, ms)) : null;
  const kierrokset = haaste ? [haaste, ...uusimmat.filter((k) => tunnus(k) !== tunnus(haaste))].slice(0, 2)
    /* Hubin kortti ?vuoro=aamu avaa päivän toisen kierroksen. */
    : sp.vuoro === "aamu" || sp.vuoro === "ilta" ? [...uusimmat].sort((a, b) => Number(b.slotti === sp.vuoro) - Number(a.slotti === sp.vuoro)) : uusimmat;
  const p = haaste && typeof sp.tulos === "string" && /^\d{1,3}$/.test(sp.tulos) ? Number(sp.tulos) : null;
  const kaveri: KaverinTulos | null = p !== null && p <= SN_MAX
    ? { otsikko: `Kaverisi sai ${p}/${SN_MAX} pistettä.`, rivi: haasterivi("Pelaa sama kierros", p === SN_MAX), luku: String(p), lyhyt: String(p), arvo: p }
    : null;
  const alku = p === null && typeof sp.valinta === "string" ? kierrokset[0]?.tehtavat[0].asemat.find((a) => a.id === sp.valinta)?.id ?? null : null;
  return (
    <>
      <JsonLd data={peliLd({ name: SN_NIMI, url: SN_SIVU, description: KUVAUS })} />
      {kierrokset.length ? (
        <SaaniekkaClient kierrokset={kierrokset} tanaan={helsinginPvm(ms)} kaveri={kaveri} alkuValinta={alku}
          seuraavaPeli={Object.fromEntries(kierrokset.map((k) => [tunnus(k), <SeuraavaPeli key={tunnus(k)} peli="kartta:saaniekka" kierros={tunnus(k)} />]))} ala={<Suspense fallback={null}><SaaAla /></Suspense>} />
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
