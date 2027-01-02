// KAKSI TOTTA, YKSI TARUA — /peli/kaksi-totta/[teema] (Heikki 5.12.2026: Euroviisut ensin, myöhemmin muut aiheet ja hubi).
// Kierros arvotaan palvelimella siemenestä: ?sarja=<siemen> antaa saman kierroksen (jaettu linkki, ?oikein= kaverin
// tulos), ilman sitä arvotaan uusi. Selaimeen lähtevät vain kierroksen kortit.
// Kokoelman banneri (Heikki 8.12.2026): ?kortti=<tarun fakta-id> = ensimmäinen kortti on bannerin kortti, ?valinta=1–3 =
// pelaajan valinta on jo tehty (peli alkaa paljastuksesta). Jaettu linkki säilyttää kortin (sarja + kortti).
// Euroviisut aukeaa kokoelman kanssa (euroviisutTila): ennen sitä vain esikatselussa, ei hakukoneisiin.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { kaudella } from "@/lib/kausi";
import { arvoKierros, korttiFaktasta } from "@/lib/kaksitotta/arvonta";
import { KT_NIMI, ktTeema } from "@/lib/kaksitotta/teemat";
import KaksiTottaClient from "@/components/tn20/kaksitotta/KaksiTottaClient";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ teema: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const SIEMEN = /^[a-z0-9]{3,16}$/;
const KORTTI = /^[a-z0-9-]{2,64}$/;
const kuvaus = (nimi: string) => `${KT_NIMI}: ${nimi}. Kolme väitettä, joista yksi on tarua. Löydätkö sen?`;

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const t = ktTeema((await params).teema);
  if (!t) return {};
  const polku = `/peli/kaksi-totta/${t.slug}`;
  return {
    ...(t.julkaistu && kaudella(t.kausi) ? {} : { robots: { index: false, follow: t.julkaistu } }),
    title: `${KT_NIMI}: ${t.nimi} | Tietoniekka`,
    description: kuvaus(t.nimi),
    alternates: { canonical: polku },
    ...jakoMeta({
      title: `${KT_NIMI}: ${t.nimi}`,
      description: "Kolme väitettä, joista yksi on tarua. Löydätkö sen?",
      url: jakoOsoite(polku, await searchParams, ["sarja", "kortti", "oikein"]),
      kuva: `/og/kokoelma/${t.koti.kokoelma}`,
    }),
  };
}

export default async function KaksiTottaSivu({ params, searchParams }: Props) {
  const t = ktTeema((await params).teema);
  if (!t || !(await t.auki())) notFound();
  const sp = await searchParams;
  const pyydetty = typeof sp.sarja === "string" && SIEMEN.test(sp.sarja) ? sp.sarja : null;
  const siemen = pyydetty ?? Math.random().toString(36).slice(2, 10).padEnd(3, "0");
  const alku = typeof sp.kortti === "string" && KORTTI.test(sp.kortti) ? korttiFaktasta(t.data, sp.kortti) : null;
  const kortit = arvoKierros(t.data, t.slug, siemen, undefined, alku ?? undefined);
  if (!kortit) notFound();
  // Valinta bannerista (?kortti=) tai edellisen pelin tuloksesta (?sarja=), ei kaverin haastelinkistä: 1–3 → 0–2.
  const valinta = (pyydetty ? sp.oikein === undefined : alku) && typeof sp.valinta === "string" && /^[1-3]$/.test(sp.valinta) ? Number(sp.valinta) - 1 : null;
  const polku = `/peli/kaksi-totta/${t.slug}`;
  const kaverinOikein = pyydetty && typeof sp.oikein === "string" && /^(10|[0-9])$/.test(sp.oikein) ? Number(sp.oikein) : null;
  return (
    <>
      <JsonLd data={peliLd({ name: `${KT_NIMI}: ${t.nimi}`, url: polku, description: kuvaus(t.nimi) })} />
      <KaksiTottaClient
        kortit={kortit}
        teema={{ slug: t.slug, nimi: t.nimi, koti: { href: t.koti.href, nimi: t.koti.nimi }, kuva: kokoelmaKortti(t.koti.kokoelma)?.img ?? null }}
        siemen={siemen}
        polku={polku}
        seuraavaPeli={<SeuraavaPeli peli={`kaksi-totta:${t.slug}`} />}
        jatko={<PelinJalkeen peli={`kaksi-totta:${t.slug}`} />}
        kaverinOikein={kaverinOikein}
        alkuKortti={alku ? alku.faktaId : null}
        alkuValinta={valinta}
      />
    </>
  );
}
