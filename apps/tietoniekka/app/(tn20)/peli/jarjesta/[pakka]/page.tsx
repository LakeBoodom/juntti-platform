// JÄRJESTÄ — pakan sivu /peli/jarjesta/<pakka>. Datapakat (pakat.ts) ja henkilöpakat (hub.ts) samalla pelinäkymällä
// (RiviPeli). Peli alkaa heti: rivi arvotaan palvelimella. Jaettu rivi: ?r=<lyhenteet> (lyhytRivi.ts), vanhat ?kohteet=id,… ja
// ?henkilot=id,… avautuvat edelleen (myös henkilösivun nosto). Vanhat ja poistetut osoitteet ohjataan next.config.mjs:ssä.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { kaudella } from "@/lib/kausi";
import { NAKYVAT, haePakka, pakkaHref } from "@/lib/jarjesta/pakat";
import { HUB, IKA_PAKAT, haeIkaPakka } from "@/lib/jarjesta/hub";
import { puraRivi } from "@/lib/jarjesta/lyhytRivi";
import { ALOITUS, riviPeli } from "@/lib/jarjesta/rivipeli";
import { arvoRivi, jaettuRivi } from "@/lib/jarjesta/rivit";
import RiviPeli, { EiRivia } from "@/components/tn20/jarjesta/RiviPeli";
import { koukkuTeksti } from "@/lib/koukku";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamicParams = false;

type Haku = Promise<Record<string, string | string[] | undefined>>;

export function generateStaticParams() {
  return [...IKA_PAKAT, ...NAKYVAT].map((p) => ({ pakka: p.slug }));
}

export async function generateMetadata({ params, searchParams }: { params: Promise<{ pakka: string }>; searchParams: Haku }): Promise<Metadata> {
  const slug = (await params).pakka;
  /* Esikatselukortti (Jakotekstit v4 §4): "{pakka} – järjestyspeli" ja pakan oma lause; sama kortti tulokselle
     (tulos on viestissä). og:url = jaettu linkki, jotta kaveri saa saman rivin. */
  const sp = await searchParams;
  const ika = haeIkaPakka(slug);
  if (ika) {
    const nimi = `Ikäjärjestys: ${ika.nimi}`;
    const kuvaus = ika.kuvaus;
    return {
      title: `${nimi} – järjestä syntymävuoden mukaan | Tietoniekka`,
      description: kuvaus,
      alternates: { canonical: ika.href },
      ...jakoMeta({ ...esikatselu({ nimi: ika.nimi, muoto: "ikajarjestys", lause: ika.pelilause, koukku: koukkuTeksti(ika.koukku) }), url: jakoOsoite(ika.href, sp, ["r", "henkilot", "rivi", "tulos"]), kuva: `/og/jarjesta/${ika.slug}` }),
    };
  }
  const p = haePakka(slug);
  if (!p) return {};
  const url = pakkaHref(p);
  return {
    ...(p.julkaistu && kaudella(p.kausi) ? {} : { robots: { index: false, follow: true } }),
    title: `${p.seoTitle} | Tietoniekka`,
    description: `${p.kuvaus} ${p.rajaus}`,
    alternates: { canonical: url },
    ...jakoMeta({ ...esikatselu({ nimi: p.kortti.otsikko, muoto: "jarjesta", lause: p.pelilause, koukku: koukkuTeksti(p.koukku) }), url: jakoOsoite(url, sp, ["r", "kohteet", "tulos"]), kuva: `/og/jarjesta/${p.slug}` }),
  };
}

export default async function JarjestaPakkaPage({ params, searchParams }: { params: Promise<{ pakka: string }>; searchParams: Haku }) {
  const slug = (await params).pakka;
  const sp = await searchParams;
  const tiedot = riviPeli(slug);
  if (!tiedot || (!haeIkaPakka(slug) && !haePakka(slug))) notFound();
  const idt = [sp.kohteet, sp.henkilot].find((x) => typeof x === "string") as string | undefined;
  const jaettu = await jaettuRivi(slug, { lyhenteet: puraRivi(sp.r), idt: idt?.split(",") });
  const alku = jaettu.length ? jaettu : await arvoRivi(slug, crypto.randomUUID());
  if (alku.length <= ALOITUS) return <EiRivia koti={HUB} />;
  /* Haastetun polku (v4 §5): kaverin tulos vain, kun linkki kantaa saman rivin ja saman pelitavan (kaikki = lisäysten määrä). */
  const t = jaettuTulos(sp.tulos);
  const p = haePakka(slug), ika = haeIkaPakka(slug);
  return (
    <>
      <JsonLd data={peliLd({ name: ika ? `Ikäjärjestys: ${ika.nimi}` : p!.seoTitle, url: tiedot.href, description: (ika ?? p!).kuvaus })} />
      <RiviPeli tiedot={tiedot} alku={alku} slug={slug} kaverinTulos={jaettu.length && t?.kaikki === alku.length - ALOITUS ? t : null} alkuPaikka={jaettu.length && !t && /^[012]$/.test(String(sp.valinta)) ? Number(sp.valinta) : null} seuraava={<SeuraavaPeli peli={`jarjesta:${slug}`} />} jatko={<PelinJalkeen peli={`jarjesta:${slug}`} />} />
    </>
  );
}
