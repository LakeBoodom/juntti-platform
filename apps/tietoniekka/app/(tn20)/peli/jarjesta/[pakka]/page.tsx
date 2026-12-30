// JÄRJESTÄ — pakan sivu /peli/jarjesta/<pakka> (brief §2 3.10.2026, vaalit-brief §2 5.10.2026, osa C 31.10.2026).
// Kaksi pakkatyyppiä: Laita järjestykseen -pakat (pakat.ts, vain julkaistut) ja henkilöpakat (Ikäjärjestys,
// lib/jarjesta/hub.ts). Muut osoitteet 404 (vanhat ikajarjestys-<aihe> ohjataan next.config.mjs:ssä).
// Ilman parametreja sivu on pelin aloitus. Hubin kortista (?aloita=1) ensimmäinen kierros arvotaan jo palvelimella,
// jolloin pelaaja on heti pelilaudalla. Täsmälleen annettu kierros: ?kohteet=id,… (pakat: jaettu kierros ja hubin
// rivin jaettu tulos) ja ?henkilot=id,… (henkilöpakat: jaettu tai henkilösivun kierros; &rivi=1 = järjestys säilyy).
// Jaetut linkit ovat 27.12.2026 alkaen lyhyitä: ?r=<lyhenteet> (lib/jarjesta/lyhytRivi.ts); pitkät avautuvat edelleen.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { kaudella } from "@/lib/kausi";
import { NAKYVAT, haePakka, pakkaHref } from "@/lib/jarjesta/pakat";
import { haeJarjestysKierros, haeJarjestysKohteet, haeLyhytRivi } from "@/lib/jarjesta/kierros";
import { IKA_PAKAT, haeIkaPakka, type IkaPakka } from "@/lib/jarjesta/hub";
import { puraRivi } from "@/lib/jarjesta/lyhytRivi";
import { getChainRound, getChainRoundByIds, haeHenkiloIdt } from "@/lib/ikajarjestys";
import { henkiloKuva } from "@/lib/henkilokuvat";
import JarjestaClient from "./JarjestaClient";
import IkajarjestysClient from "./IkajarjestysClient";
import { koukkuTeksti } from "@/lib/koukku";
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

/** Haastetun polku (v4 §5): kaverin tulos (?tulos=n-total) vain, kun linkki kantaa saman rivin (total = rivin koko). */
function kaverinTulos(raw: string | string[] | undefined, rivinKoko: number) {
  const t = jaettuTulos(raw);
  return t && rivinKoko > 0 && t.kaikki === rivinKoko ? t : null;
}

export default async function JarjestaPakkaPage({ params, searchParams }: { params: Promise<{ pakka: string }>; searchParams: Haku }) {
  const slug = (await params).pakka;
  const sp = await searchParams;
  const aloita = sp.aloita === "1" || sp.autostart === "1";
  const ika = haeIkaPakka(slug);
  const lyhyt = puraRivi(sp.r);
  if (ika) {
    const henkilot = lyhyt ? await haeHenkiloIdt(lyhyt) : typeof sp.henkilot === "string" ? sp.henkilot.split(",") : null;
    return <IkajarjestysSivu pakka={ika} aloita={aloita} henkilot={henkilot} rivi={!!lyhyt || sp.rivi === "1"} tulos={sp.tulos} />;
  }
  const p = haePakka(slug);
  if (!p) notFound();
  const kohteet = lyhyt ? await haeLyhytRivi(p.slug, lyhyt) : typeof sp.kohteet === "string" ? await haeJarjestysKohteet(p.slug, sp.kohteet.split(",")) : [];
  const initialRound = kohteet.length ? kohteet : aloita ? await haeJarjestysKierros(p.slug) : null;
  return (
    <>
      <JsonLd data={peliLd({ name: p.seoTitle, url: pakkaHref(p), description: p.kuvaus })} />
      <JarjestaClient key={initialRound ? "aloitettu" : "aloitus"} pakka={p} initialRound={initialRound} kaverinTulos={kaverinTulos(sp.tulos, kohteet.length)} jatko={<PelinJalkeen peli={`jarjesta:${p.slug}`} />} />
    </>
  );
}

/** Ikäjärjestyksen pakka (entinen /peli/ikajarjestys?category=, siirretty osaan C 31.10.2026). */
async function IkajarjestysSivu({ pakka, aloita, henkilot, rivi, tulos }: { pakka: IkaPakka; aloita: boolean; henkilot: string[] | null; rivi: boolean; tulos: string | string[] | undefined }) {
  // Henkilösivun nosto ja jaettu kierros: ?henkilot=id,id,… → täsmälleen nämä (design v0.3, 4a); hubin rivi järjestyksineen.
  const initialRound = henkilot ? await getChainRoundByIds(henkilot, rivi) : aloita ? await getChainRound(pakka.kategoria) : null;

  // P3 (Heikki 21.10.2026): aloitukseen kasvoketju — kahdeksan kasvoa vanhimmasta nuorimpaan selittää pelin yhdellä
  // silmäyksellä. Vain omat kuvakopiot (henkiloKuva); kaksi arvontaa, jotta kahdeksan kuvallista löytyy.
  let kasvot: Array<{ id: string; name: string; kuva: string; birthDate: string }> = [];
  if (!initialRound?.length) {
    const ehdokkaat = [...(await getChainRound(pakka.kategoria)), ...(await getChainRound(pakka.kategoria))];
    const nahty = new Set<string>();
    for (const h of ehdokkaat) {
      const kuva = henkiloKuva(h.image_url);
      if (!kuva || nahty.has(h.id) || kasvot.length >= 8) continue;
      nahty.add(h.id);
      kasvot.push({ id: h.id, name: h.name, kuva, birthDate: h.birthDate });
    }
    kasvot = kasvot.sort((a, b) => a.birthDate.localeCompare(b.birthDate));
  }

  return (
    <>
      <JsonLd data={peliLd({ name: `Ikäjärjestys: ${pakka.nimi}`, url: pakka.href, description: pakka.kuvaus })} />
      <IkajarjestysClient pakka={pakka} initialRound={initialRound?.length ? initialRound : null} kasvot={kasvot} kaverinTulos={henkilot ? kaverinTulos(tulos, initialRound?.length ?? 0) : null} jatko={<PelinJalkeen peli={`jarjesta:${pakka.slug}`} />} />
    </>
  );
}
