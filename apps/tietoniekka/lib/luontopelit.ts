// LUONNON PELIT (Heikki 14.12.2026): Luonto-kokoelman kolme pelikorttia, joissa on päivän oikea haaste (sama malli kuin
// Juhlat-sivun joulupeleissä, lib/jouluhaasteet.ts). Napautus avaa pelin samasta kohdasta vastaus annettuna. Sama kaikille
// koko Helsingin päivän. Järjestä-kortissa vuorottelevat tunturit, järvet ja kansallispuistot.
import { haePaivanRivi } from "./jarjesta/kierros";
import { lyhyetKortit } from "./kaksitotta/arvonta";
import { ktTeema } from "./kaksitotta/teemat";
import { nostoKysymys } from "./kumpi/sivu";
import { teemaSlugilla } from "./kumpi/teemat";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";

/** Pelit, jotka ovat korteissa eivätkä siksi toistu sivun alareunan pelirivissä. */
export const LUONNON_KORTTIPELIT = new Set(["kaksi-totta-luonto", "kumpi-luonto"]);

const RIVIT = [
  { slug: "tunturit-korkeus", kysymys: "Laita tunturit korkeimmasta matalimpaan" },
  { slug: "jarvet-pinta-ala", kysymys: "Laita järvet suurimmasta pienimpään" },
  { slug: "kansallispuistot-pinta-ala", kysymys: "Laita kansallispuistot suurimmasta pienimpään" },
];

/** Kumpi?-kortissa eläimet, järvet, joet ja tunturit: puistojen kävijämääriin ja majakoiden vuosiin harvalla on arvausta. */
const KUMPI_AIHEET = new Set(["species_weight_kg", "length_cm", "wingspan_cm", "speed_kmh", "lifespan_years", "area_km2", "height_m", "river_length"]);

const osoite = (polku: string, p: Record<string, string>) => `${polku}?${new URLSearchParams(p)}`;

export async function kaksiTotta(n: number, teema: "luonto" | "euroviisut" = "luonto"): Promise<PelimuotoKortti | null> {
  const t = ktTeema(teema);
  const kortit = t ? lyhyetKortit(t.data, `${teema}pelit`) : [];
  const k = kortit[n % Math.max(1, kortit.length)];
  if (!k) return null;
  const polku = `/peli/kaksi-totta/${teema}`, kysymys = "Mikä näistä on tarua?";
  return {
    tyyppi: "kaksi-totta", href: polku, otsikko: kysymys,
    haaste: {
      kysymys, href: osoite(polku, { kortti: k.faktaId }),
      vaihtoehdot: k.vaitteet.map((v, i) => ({ teksti: v.teksti, href: osoite(polku, { kortti: k.faktaId, valinta: String(i + 1) }) })),
    },
  };
}

export async function kumpi(iso: string, aiheet: Set<string> = KUMPI_AIHEET): Promise<PelimuotoKortti | null> {
  const t = teemaSlugilla("luonto");
  const nosto = t ? await nostoKysymys(t, iso, (q) => aiheet.has(q.attr)) : null;
  if (!nosto) return null;
  const polku = "/kumpi/luonto", { q, siemen } = nosto;
  return {
    tyyppi: "kumpi", href: polku, otsikko: q.lause,
    haaste: {
      kysymys: q.lause, href: osoite(polku, { sarja: siemen }),
      vaihtoehdot: q.vaihtoehdot.map((v, i) => ({ teksti: v.nimi, href: osoite(polku, { sarja: siemen, valinta: String(i + 1) }) })),
    },
  };
}

export async function jarjesta(n: number, iso: string, pakka?: string): Promise<PelimuotoKortti | null> {
  const p = RIVIT.find((r) => r.slug === pakka) ?? RIVIT[n % RIVIT.length];
  const rivi = await haePaivanRivi(p.slug, iso);
  if (!rivi.length) return null;
  const polku = `/peli/jarjesta/${p.slug}`;
  return {
    tyyppi: "jarjesta", href: polku, otsikko: p.kysymys,
    haaste: { kysymys: p.kysymys, href: osoite(polku, { kohteet: rivi.map((r) => r.id).join(",") }), rivi: rivi.map((r) => r.name) },
  };
}

/** Päivän kolme pelikorttia. Peli, josta ei synny haastetta (kanta ei vastaa), jää pois. */
export async function luontopelit(iso: string): Promise<PelimuotoKortti[]> {
  const n = Math.round(Date.parse(iso) / 864e5);
  return (await Promise.all([kaksiTotta(n), kumpi(iso), jarjesta(n, iso)])).flatMap((k) => k ?? []);
}
