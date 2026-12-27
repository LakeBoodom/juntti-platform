// Sääniekan ja Kelikameran alaosan valinnat: kuvapelit ja toisen kokoelman nosto (Heikki 22.12.2026). Visasivun oma
// alaosa on jaettu lohko (components/tn20/visa3), eikä se käytä tätä.
import { siemen } from "@/lib/jarjesta/siemen";
import { paivaNumero } from "@/lib/luonto2/kausi";
import type { Nosto, Visa2 } from "./pilotti";
import { haeKoukut } from "./tiesitko";

export const KUVAPELIT: Visa2["kuvapeli"][] = [
  { laji: "elaimet", muoto: "lahelta" }, { laji: "linnut", muoto: "tunnista" }, { laji: "liput", muoto: "tunnista" },
  { laji: "elaimet", muoto: "sprintti" }, { laji: "kasvit", muoto: "tunnista" },
];

const luku = (s: string) => siemen(s)();

const NOSTOJA = 3;
/** Toisen kokoelman nosto: päivittäin ja sivuittain vaihtuva Tiesitkö?-kysymys, kaudella puolet kerroista kauden kysymys.
 *  Kolme ehdokasta eri visoista, jotta jo pelattu visa korvautuu seuraavalla. */
export async function tiesitkoNostot(v: { slug: string | null; collection: string | null }, iso: string, pois: string[]): Promise<Nosto[]> {
  const kelvot = (await haeKoukut(iso).catch(() => [])).filter((k) => k.kokoelma !== v.collection && k.slug !== v.slug && !pois.includes(k.slug));
  const paiva = paivaNumero(iso), kausivuoro = (paiva + Math.floor(luku(`${v.slug}|kausi`) * 2)) % 2 === 0;
  /* Kierros vaihtuu, kun lista on käyty läpi: sama kysymys ei toistu sivulla ennen sitä. */
  const jono = (lista: typeof kelvot) => {
    const j = [...lista].sort((a, b) => luku(`${v.slug}|${a.slug}|${a.nro}`) - luku(`${v.slug}|${b.slug}|${b.nro}`));
    const alku = j.length ? Math.floor(paiva / 2) % j.length : 0;
    return [...j.slice(alku), ...j.slice(0, alku)];
  };
  const kausi = jono(kelvot.filter((k) => k.kausi)), muut = jono(kelvot.filter((k) => !k.kausi));
  const nahty = new Set<string>();
  return (kausivuoro ? [...kausi, ...muut] : [...muut, ...kausi])
    .filter((k) => !nahty.has(k.slug) && nahty.add(k.slug)).slice(0, NOSTOJA)
    .map(({ slug, savy, nro, kuva, kuvaPos }) => ({ slug, savy, nro, kuva, kuvaPos }));
}
