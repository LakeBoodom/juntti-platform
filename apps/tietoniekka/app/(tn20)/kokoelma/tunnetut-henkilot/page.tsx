// TÄHDET JA LEGENDAT (/kokoelma/tunnetut-henkilot) kokoelmarungolla 3 (Heikki 24.12.2026). Sisältö
// lib/kokoelmat/runko3/tahdet.ts, henkilöt lib/tahdet/data.ts. Osoite ja hakukonetiedot ennallaan. TahdetKehys avaa
// sivun omat pelit ankkurista #peli-<nimi>; ryhmäankkurit #osio-henkilot-<ryhmä> ovat osioiden id:t.
import "../../tahdet.css";
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import OmatPelit, { KaksiTottaPohja, KukaOlenPohja, TeemaPohja } from "@/components/tn20/tahdet/OmatPelit";
import TahdetKehys from "@/components/tn20/tahdet/TahdetKehys";
import { jakoMeta } from "@/lib/jakoMeta";
import { tahdet3 } from "@/lib/kokoelmat/runko3/tahdet";
import { getPageContent } from "@/lib/pageContent";
import { haeTahdet } from "@/lib/tahdet/data";

export const revalidate = 300; // synttärit ja päivän arvoitus päivittyvät; sama ISR kuin ennen

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("tunnetut-henkilot");
  const title = pc?.seo_title ?? "Tunnetut henkilöt — tietovisat";
  const description = pc?.seo_description ?? "Näyttelijät, artistit, urheilijat ja muut tutut kasvot — kuinka hyvin tunnet heidät?";
  const canonical = `${SITE_URL}/kokoelma/tunnetut-henkilot`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/tunnetut-henkilot" }) };
}

export default async function TahdetJaLegendat({ searchParams }: { searchParams: SivunParametrit }) {
  const d = await haeTahdet();
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  return (
    <TahdetKehys aineisto={{ tahdet: d.tahdet, sukunimet: d.sukunimet, paiva: d.paiva }}>
      <Runko3Sivu asetus={tahdet3} omatPelit={<OmatPelit iso={d.paiva} />} omatPohjat={[<KukaOlenPohja key="kuka-olen" />, <TeemaPohja key="teema" iso={d.paiva} />, <KaksiTottaPohja key="kaksi-totta" />]} searchParams={searchParams} />
    </TahdetKehys>
  );
}
