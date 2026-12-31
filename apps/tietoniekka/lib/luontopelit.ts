// KAKSI TOTTA -KORTTI: Luonnon ja Euroviisujen päivän väitekolmikko (Heikki 14.12.2026). Napautus avaa pelin samasta kortista. Sama kaikille
// koko Helsingin päivän.
import { lyhyetKortit } from "./kaksitotta/arvonta";
import { ktTeema } from "./kaksitotta/teemat";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";

const osoite = (polku: string, p: Record<string, string>) => `${polku}?${new URLSearchParams(p)}`;

export async function kaksiTotta(n: number, teema: "luonto" | "euroviisut" | "joulu" = "luonto"): Promise<PelimuotoKortti | null> {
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
