// RAJANAAPURIT: YHDYSVALLAT — Rajanaapurien variantti osavaltioilla (CD-handoff 1.11.2026). Sama moottori ja
// näkymä kuin maapelissä; aineisto lib/rajanaapurit/osavaltiot.json, ei aluevalintaa (Heikki 1.11.2026).
//   /peli/rajanaapurit/osavaltiot              viikon reitti + hero (lib/reittipeli/viikonReitit.ts)
//   /peli/rajanaapurit/osavaltiot?reitti=x7k2  tietty reitti (Arvo uusi reitti, haastelinkki); ?reitti=uusi arpoo uuden
//   /peli/osavaltiot                           ohjaus tänne (next.config.mjs)

import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import type { Metadata } from "next";
import { helsinginPaiva } from "@/lib/aika";
import { arvoUsaReitti, usaReittiAlueista, USA_ALUEET, usaAlueTunnuksella } from "@/lib/rajanaapurit/osavaltiot";
import { RN_USA_SIVU } from "@/lib/rajanaapurit";
import { sivunReitti, viikonAikavali } from "@/lib/reittipeli/viikonReitit";
import ReittipeliClient from "@/components/tn20/reittipeli/ReittipeliClient";
import { haasteenAlueet, reittiJakokuva, reittiLinkki, uusiReittihaaste } from "@/lib/reittipeli/kuvat";
import { reittiKaveri } from "@/lib/kaveri";
import { uusiReittiSiemen } from "@/lib/kuntaliitos";
import { maanantai, viikonSiemen } from "@/lib/reittipeli/viikonReitit";
import { redirect } from "next/navigation";
import "../../kuntaliitos/kuntaliitos.css";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import { reittiValinta } from "@/lib/seuraavapeli/osoite";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

const KUVAUS = "Järjestä kahdeksan Yhdysvaltain osavaltiota reitiksi niin, että jokaisella vierekkäisellä parilla on yhteinen maaraja. Uusi viikon reitti joka maanantai.";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: "Osavaltionaapurit – rakenna reitti osavaltioiden kautta | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: RN_USA_SIVU },
    ...jakoMeta({
      /* Jaettu reitti (Karttapelit 2.4 §7): otsikko haasteena, kuvaus mekaniikkana; muuten pelin nimi. */
      ...(reittiLinkki("osavaltiot", sp) ?? esikatselu({ nimi: "Osavaltionaapurit", muoto: "osavaltiot" })),
      url: jakoOsoite(RN_USA_SIVU, sp, ["alue", "reitti", "tulos", "y"]),
      kuva: reittiJakokuva("osavaltiot", sp, `/og/reitti/osavaltiot?reitti=${viikonSiemen(maanantai(helsinginPaiva().iso))}`),
    }),
  };
}

const SIEMEN = /^[a-z0-9-]{3,40}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function OsavaltiotSivu({ searchParams }: Props) {
  const sp = await searchParams;
  const alue = usaAlueTunnuksella(typeof sp.alue === "string" ? sp.alue : null);
  /* Arvo uusi reitti / oma alue: palvelin arpoo ja ohjaa haastelinkkiin (lib/reittipeli/haaste.ts, Karttapelit 2.4). */
  if (sp.reitti === "uusi") redirect(`${RN_USA_SIVU}?${alue ? `alue=${alue.tunnus}&` : ""}reitti=${uusiReittihaaste("osavaltiot", alue?.tunnus ?? null) ?? uusiReittiSiemen()}`);
  const pyydetty = typeof sp.reitti === "string" && SIEMEN.test(sp.reitti) ? sp.reitti : null;
  const paiva = helsinginPaiva();
  const valinta = sivunReitti("osavaltiot", { paivaIso: paiva.iso, pyydetty, ryhma: alue?.nimi ?? null }, { arvo: arvoUsaReitti, alueista: usaReittiAlueista, haaste: (t) => haasteenAlueet("osavaltiot", t) });
  return (
    <>
      <JsonLd data={peliLd({ name: "Osavaltionaapurit", url: RN_USA_SIVU, description: KUVAUS })} />
      <ReittipeliClient
        peli="osavaltiot"
        reitti={valinta.reitti}
        maakunnat={USA_ALUEET}
        maakuntaTunnus={alue?.tunnus ?? null}
        siemen={valinta.siemen}
        paivanReitti={!pyydetty}
        reittiNimi={alue ? `Päivän reitti ${paiva.pv}.${paiva.kk}.` : `Viikon reitti ${viikonAikavali(valinta.kuluva)}`}
        otsikko={valinta.otsikko}
        intro={valinta.intro}
        seuraavaPeli={<SeuraavaPeli peli="kartta:osavaltiot" alue={alue?.tunnus ?? null} />}
        alkuValinta={pyydetty ? reittiValinta(sp) : null}
        jatko={<PelinJalkeen peli="kartta:osavaltiot" />}
        kaveri={pyydetty ? reittiKaveri(sp.tulos, sp.y) : null}
      />
    </>
  );
}
