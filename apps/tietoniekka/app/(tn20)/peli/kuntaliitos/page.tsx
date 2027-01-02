// KUNTALIITOS — reittipelin sivu (CD "Kuntaliitos v0.2", kierros 5 = v1:n säännöt).
// Julkaistu 26.9.2026 Pelimuodot-valikkoon (Heikki: "Mene suosituksillasi").
//   /peli/kuntaliitos               viikon reitti + hero (sama kaikille koko viikon, lib/reittipeli/viikonReitit.ts)
//   /peli/kuntaliitos?reitti=x7k2   tietty reitti (Arvo uusi reitti, haastelinkki)
//   /peli/kuntaliitos?maakunta=uusimaa   reitti alkaa Uudeltamaalta (oma päivän reitti per maakunta)
//   /peli/kuntaliitos?reitti=kaupunki-mikkeli   kaupunkisivun reitti herolla (lib/kuntaliitos/kaupunkireitit.ts)
// Reitti ja sen alueen kartta arvotaan palvelimella (lib/kuntaliitos/reitti.ts).

import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import type { Metadata } from "next";
import { helsinginPaiva } from "@/lib/aika";
import { arvoReitti, reittiAlueista, KL_MAAKUNNAT, maakuntaTunnuksella } from "@/lib/kuntaliitos/reitti";
import { sivunReitti, viikonAikavali } from "@/lib/reittipeli/viikonReitit";
import ReittipeliClient from "@/components/tn20/reittipeli/ReittipeliClient";
import { haasteenAlueet, reittiJakokuva, reittiLinkki, uusiReittihaaste } from "@/lib/reittipeli/kuvat";
import { reittiKaveri } from "@/lib/kaveri";
import { uusiReittiSiemen } from "@/lib/kuntaliitos";
import { redirect } from "next/navigation";
import "./kuntaliitos.css";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import { reittiValinta } from "@/lib/seuraavapeli/osoite";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

/* og:url = jaettu haastelinkki parametreineen (Heikki 23.10.2026); canonical pysyy parametrittomana. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: "Kuntaliitos – rakenna reitti naapurikuntien kautta | Tietoniekka",
    description:
      "Järjestä kahdeksan kuntaa reitiksi niin, että jokaisella vierekkäisellä parilla on yhteinen raja. Uusi viikon reitti joka maanantai – tunnetko Suomen kuntakartan?",
    // Reittiparametrit (?reitti=) ovat saman sivun muunnelmia
    alternates: { canonical: "/peli/kuntaliitos" },
    ...jakoMeta({
      /* Jaettu reitti (Karttapelit 2.4 §7): otsikko haasteena, kuvaus mekaniikkana; muuten pelin nimi. */
      ...(reittiLinkki("kuntaliitos", sp) ?? esikatselu({ nimi: "Kuntaliitos", muoto: "kuntaliitos" })),
      url: jakoOsoite("/peli/kuntaliitos", sp, ["maakunta", "reitti", "tulos", "y"]),
      kuva: reittiJakokuva("kuntaliitos", sp, "/og/sivu/kuntaliitos"),
    }),
  };
}

const SIEMEN = /^[a-z0-9-]{3,40}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function KuntaliitosSivu({ searchParams }: Props) {
  const sp = await searchParams;
  const maakunta = maakuntaTunnuksella(typeof sp.maakunta === "string" ? sp.maakunta : null);
  /* Arvo uusi reitti / oma alue (?reitti=uusi): palvelin arpoo reitin (alueen sisällä, jos mahdollista) ja ohjaa
     haastelinkkiin, jossa reitti on itse tunnisteessa (lib/reittipeli/haaste.ts, Karttapelit 2.4). */
  if (sp.reitti === "uusi") redirect(`/peli/kuntaliitos?${maakunta ? `maakunta=${maakunta.tunnus}&` : ""}reitti=${uusiReittihaaste("kuntaliitos", maakunta?.tunnus ?? null) ?? uusiReittiSiemen()}`);
  const pyydetty = typeof sp.reitti === "string" && SIEMEN.test(sp.reitti) ? sp.reitti : null;
  const paiva = helsinginPaiva();
  const valinta = sivunReitti("kuntaliitos", { paivaIso: paiva.iso, pyydetty, ryhma: maakunta?.nimi ?? null }, { arvo: arvoReitti, alueista: reittiAlueista, haaste: (t) => haasteenAlueet("kuntaliitos", t) });
  const kaveri = pyydetty ? reittiKaveri(sp.tulos, sp.y) : null;
  return (
    <>
      <JsonLd data={peliLd({ name: "Kuntaliitos", url: "/peli/kuntaliitos", description: "Järjestä kahdeksan kuntaa reitiksi niin, että jokaisella vierekkäisellä parilla on yhteinen raja. Uusi viikon reitti joka maanantai." })} />
      <ReittipeliClient
        peli="kuntaliitos"
        reitti={valinta.reitti}
        maakunnat={KL_MAAKUNNAT}
        maakuntaTunnus={maakunta?.tunnus ?? null}
        siemen={valinta.siemen}
        paivanReitti={!pyydetty}
        reittiNimi={maakunta ? `Päivän reitti ${paiva.pv}.${paiva.kk}.` : `Viikon reitti ${viikonAikavali(valinta.kuluva)}`}
        otsikko={valinta.otsikko}
        intro={valinta.intro && !kaveri}
        seuraavaPeli={<SeuraavaPeli peli="kartta:kuntaliitos" alue={maakunta?.tunnus ?? null} />}
        alkuValinta={pyydetty ? reittiValinta(sp) : null}
        jatko={<PelinJalkeen peli="kartta:kuntaliitos" />}
        kaveri={kaveri}
      />
    </>
  );
}
