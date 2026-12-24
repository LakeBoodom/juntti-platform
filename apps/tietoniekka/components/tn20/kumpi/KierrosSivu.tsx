// KUMPI? 2.0 — Kierros-sivun palvelinosa (teemasivu /kumpi/[teema] ja seurasivu /kumpi/seura/[seura]).
// Kymmenen kysymystä arvotaan palvelimella siemenestä: ?sarja=<siemen> antaa saman kierroksen (jaettu linkki),
// ilman sitä arvotaan uusi. Selaimeen lähtevät vain arvotut kysymykset, ei teeman koko dataa.
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { PELIMUODOT, seuraavatPelit } from "@/lib/pelimuodot";
import { pelimuodonEhdokas } from "@/lib/seuraavaksi/hae";
import { NOSTO_ETULIITE, arvoKierros, sarjaSiemen } from "@/lib/kumpi/sivu";
import { KIERROSVERSIO } from "@/lib/kumpi/generate";
import type { Teema } from "@/lib/kumpi/teemat";
import KumpiKierros from "./KumpiKierros";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { RIVIKUVAT } from "@/lib/kumpi/teemat";
import "./kumpi.css";

/** Teeman kotikokoelma "Pelaa seuraavaksi" -valintaan: saman aiheen pelit ensin. */
const KOTI: Partial<Record<Teema["ryhma"], string>> = {
  jaakiekko: "jaakiekko", urheilu: "urheilu", suomi: "kaupungit", luonto: "luonto", maailma: "matkakohteet", ihmiset: "tunnetut-henkilot",
  viihde: "musiikki",
};

/** Teemat, joilla on oma kortti pelirekisterissä ja oma kotikokoelma. */
const OMA_PELI: Record<string, { peli: string; koti?: string }> = {
  euroviisut: { peli: "kumpi-euroviisut" },
  joulu: { peli: "kumpi-joulu", koti: "juhlat" },
  luonto: { peli: "kumpi-luonto" },
  /* Kokoelmien omat teemat (Heikki 24.12.2026). */
  "tv-sarjat": { peli: "kumpi-tv-sarjat", koti: "tv" },
  elokuvat: { peli: "kumpi-elokuvat", koti: "elokuvat" },
  jalkapallo: { peli: "kumpi-jalkapallo", koti: "jalkapallo" },
  politiikka: { peli: "kumpi-politiikka", koti: "vaalit" },
};

export default async function KierrosSivu({ teema, polku, sarja, valinta, oikein, versio }: {
  teema: Teema; polku: string; sarja: unknown; valinta?: unknown;
  /** Haastelinkin kaverin tulos (?oikein=) ja kierrosversio (?v=). */
  oikein?: unknown; versio?: unknown;
}) {
  const { siemen, pyydetty } = sarjaSiemen(teema, sarja);
  /* Vanha haastelinkki (Heikki 15.12.2026): ?sarja=…&oikein=… ilman &v=2 lähetettiin ennen kierrosten monipuolistusta,
     joten kierros arvotaan vanhalla tavalla. Bannerien ja korttien sarjalinkeissä ei ole oikein-parametria. */
  const vanha = pyydetty && typeof oikein === "string" && versio !== KIERROSVERSIO;
  /* Kokoelman banneri (Heikki 8.12.2026): ?valinta=1|2 = ensimmäiseen kysymykseen on jo vastattu bannerissa. Vain bannerin
     siemenelle, ei jaetuille linkeille (kaveri pelaa itse). */
  const alkuValinta = siemen.startsWith(NOSTO_ETULIITE) && (valinta === "1" || valinta === "2") ? (Number(valinta) - 1) as 0 | 1 : null;
  const kysymykset = await arvoKierros(teema, siemen, true, vanha);
  /* Pelinäkymä 1.5: paluu teeman omaan kokoelmaan (OMA_PELI), muuten Kumpi?-hubiin. Aihekuva kotikokoelmasta
     (720 px), muuten teeman rivikuva. */
  const omaKoti = OMA_PELI[teema.slug] ? kokoelmaKortti(OMA_PELI[teema.slug].koti ?? teema.slug) : undefined;
  const kotiKuva = kokoelmaKortti(OMA_PELI[teema.slug]?.koti ?? KOTI[teema.ryhma] ?? teema.slug)?.img;
  if (!kysymykset) notFound();
  return (
    <>
      <JsonLd data={peliLd({ name: `Kumpi? ${teema.nimi}`, url: polku, description: `Kumpi? ${teema.nimi}: kaksi vaihtoehtoa, vain toinen on oikein.` })} />
      <KumpiKierros
        kysymykset={kysymykset}
        teema={{ slug: teema.slug, nimi: teema.nimi }}
        siemen={siemen}
        polku={polku}
        alkuValinta={alkuValinta}
        versio={vanha ? null : KIERROSVERSIO}
        koti={omaKoti ? { href: omaKoti.href, nimi: omaKoti.nimi } : undefined}
        kuva={kotiKuva ?? RIVIKUVAT[teema.slug] ?? null}
        seuraavat={seuraavatPelit(OMA_PELI[teema.slug]?.peli ?? (PELIMUODOT.some((p) => p.slug === `kumpi-${teema.slug}`) ? `kumpi-${teema.slug}` : "kumpi"), OMA_PELI[teema.slug]?.koti ?? KOTI[teema.ryhma]).map((p, i) => ({ paikka: i + 1, ehdokkaat: [pelimuodonEhdokas(p, `kumpi:${p.slug}`)] }))}
      />
    </>
  );
}
