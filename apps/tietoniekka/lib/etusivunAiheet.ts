// PELAA AIHEITTAIN, etusivu (Heikki 2.1.2027), vain palvelimella: kokoelmat neljässä ryhmässä ja Lapsille. Ryhmän ensimmäinen aihe on
// pysyvä iso nosto, ellei kalenterissa (lib/etusivunTapahtumat.ts) ole ryhmän aihetta. Nimet, osoitteet ja avoin-tieto rekisteristä.
// Jako ei ole rekisterin `teema`: se ohjaa kokoelmien naapurivalintoja. Uusi kokoelma: slug ryhmään ja kuva skriptillä
// scripts/aihekuvat.py. Koonti epäonnistuu, jos avoimelta kokoelmalta puuttuu ryhmä tai kuva.
import { ajankohtaisetAiheet, TAPAHTUMAT } from "@/lib/etusivunTapahtumat";
import { KOKOELMA_KORTIT, kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { LAPSET_SIVU, lapsetNakyvissa } from "@/lib/lapset/data";
import mitat from "./kuvamitat.json";

const RYHMAT = [
  { avain: "viihde", nimi: "Viihde", vari: "#b87be8", aiheet: ["musiikki", "tunnetut-henkilot", "elokuvat", "tv", "euroviisut"] },
  { avain: "urheilu", nimi: "Urheilu", vari: "#5db8e0", aiheet: ["urheilu", "jaakiekko", "jalkapallo"] },
  { avain: "suomi", nimi: "Suomi", vari: "#e8a320", aiheet: ["historia", "nostalgia", "kaupungit", "luonto", "vaalit"] },
  { avain: "maailma", nimi: "Maailma ja kulttuuri", vari: "#ec7a5c", aiheet: ["matkakohteet", "juhlat", "kulttuuri", "tiede"] },
];
/** Kuvavisat on pelimuoto, ei aihe. */
const EI_AIHE = ["kuvavisat"];

const isoKuva = (slug: string) => `/20/etusivu/aiheet/${slug}.webp`;
const riviKuva = (slug: string) => `/20/etusivu/aiheet/${slug}-240.webp`;
const ryhmaSlugilla = (slug: string) => RYHMAT.find((r) => r.aiheet.includes(slug))?.avain;
const avoimet = KOKOELMA_KORTIT.filter((k) => k.avoin !== false && !EI_AIHE.includes(k.slug)).map((k) => k.slug);

{
  const nostettavat = new Set([...RYHMAT.map((r) => r.aiheet[0]), ...TAPAHTUMAT.flatMap((t) => t.nosto?.aihe ?? [])]);
  for (const slug of avoimet) {
    if (!ryhmaSlugilla(slug)) throw new Error(`Pelaa aiheittain: kokoelmalta "${slug}" puuttuu ryhmä (lib/etusivunAiheet.ts, RYHMAT).`);
    for (const kuva of [riviKuva(slug), ...(nostettavat.has(slug) ? [isoKuva(slug)] : [])])
      if (!(kuva in mitat)) throw new Error(`Pelaa aiheittain: kuva ${kuva} puuttuu. Lisää "${slug}" skriptiin scripts/aihekuvat.py ja aja se.`);
  }
}

export type Aihe = { slug: string; nimi: string; href: string; kuva: string };
export type AiheNosto = Aihe & { isoKuva: string; /** Ajankohtaisen aiheen merkki; pysyvällä nostolla null. */ merkki: string | null };
export type Aiheryhma = { avain: string; nimi: string; vari: string; nosto: AiheNosto | null; rivit: Aihe[] };

const aihe = (slug: string): Aihe => {
  const { nimi, href } = kokoelmaKortti(slug)!;
  return { slug, nimi, href, kuva: riviKuva(slug) };
};

export function aiheryhmat(iso: string): { ryhmat: Aiheryhma[]; lapsille: Aiheryhma | null; kokoelmia: number } {
  const nyt = ajankohtaisetAiheet(iso, (slug) => (avoimet.includes(slug) ? ryhmaSlugilla(slug) : undefined));
  const ryhmat = RYHMAT.map(({ aiheet, ...ryhma }) => {
    const auki = aiheet.filter((slug) => avoimet.includes(slug));
    const nosto = auki.find((slug) => nyt.has(slug)) ?? auki[0];
    return { ...ryhma, nosto: nosto ? { ...aihe(nosto), isoKuva: isoKuva(nosto), merkki: nyt.get(nosto) ?? null } : null, rivit: auki.filter((slug) => slug !== nosto).map(aihe) };
  });
  return {
    ryhmat, kokoelmia: avoimet.length,
    lapsille: lapsetNakyvissa() ? { avain: "lapsille", nimi: "Lapsille", vari: "#f4efe1", nosto: null, rivit: [{ slug: "lapset", nimi: "Lasten visat", href: LAPSET_SIVU, kuva: riviKuva("lapset") }] } : null,
  };
}
