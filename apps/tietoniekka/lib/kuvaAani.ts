// KUVA- JA ÄÄNIVISAT (pelimuotojen vaihe 6, 1.1.2027): hubin aiheet datana. Kärki on kokoelma, josta on vähintään kaksi kuvavisaa
// (järjestys lib/ajankohtaista.ts:stä kuten muissa hubeissa). Aihe on sivulla kerran: kärjessä, kortissa tai aiherivillä.
import { ajankohtaiset } from "./ajankohtaista";
import { kokoelmaKortti } from "./kokoelmat/rekisteri";
import { getViikkovisa, kuvavisanKansi } from "./kuvavisat2026";
import { kuvavisaPromo, type KuvavisaAvain } from "./promo/data";
import type { Pelipromo } from "./promo/tyypit";
import { paivaIndeksi } from "./tahdet/yhteiset";
import { viikkoInfo } from "./viikkovisa";

export const KUVA_AANI_SIVU = "/peli/kuva-ja-aanivisat";
export const KUVAVISAT_SIVU = "/kokoelma/kuvavisat";

/** Hubin kuvavisat. Uusi aihe = yksi rivi ja promoteksti (lib/promo/tekstit.ts). `kokoelmat`: missä aiheissa visa voi nousta kärkeen. */
const AIHEET: { avain: KuvavisaAvain; kokoelmat: string[] }[] = [
  { avain: "kuvavisa-liput", kokoelmat: ["matkakohteet"] },
  { avain: "kuvavisa-vaakunat", kokoelmat: ["kaupungit", "matkakohteet"] },
  { avain: "kuvavisa-linnut", kokoelmat: ["luonto"] },
  { avain: "kuvavisa-elaimet", kokoelmat: ["luonto"] },
  { avain: "kuvavisa-maalaukset", kokoelmat: ["kulttuuri"] },
  { avain: "kuvavisa-rakennukset", kokoelmat: ["matkakohteet", "kulttuuri", "kaupungit"] },
  { avain: "kuvavisa-kasvit", kokoelmat: ["luonto"] },
];
const KARJESSA = { min: 2, max: 3 };
/** Jos ajankohtaisissa ei ole yhtään sopivaa kokoelmaa. */
const VARA = "luonto";

export type KuvaAaniHubi = { karki: { kokoelma: string; otsikko: string; nyt: boolean; promot: Pelipromo[] }; kuvavisa: Pelipromo; aiheet: { nimi: string; href: string }[] };

export async function haeKuvaAani(iso: string): Promise<KuvaAaniHubi> {
  const omat = (kokoelma: string) => AIHEET.filter((a) => a.kokoelmat.includes(kokoelma)).slice(0, KARJESSA.max);
  const aihe = (await ajankohtaiset(iso)).find((a) => omat(a.kokoelma).length >= KARJESSA.min) ?? { kokoelma: VARA, otsikko: kokoelmaKortti(VARA)?.nimi ?? "Luonto", nyt: false };
  const karki = omat(aihe.kokoelma);
  const muut = AIHEET.filter((a) => !karki.includes(a)).map((a) => kuvavisaPromo(a.avain));
  /* Kortin aihe vaihtuu joka päivä. */
  const kuvavisa = muut[paivaIndeksi(iso) % muut.length];
  return {
    karki: { ...aihe, promot: karki.map((a) => kuvavisaPromo(a.avain)) },
    kuvavisa,
    aiheet: muut.filter((p) => p !== kuvavisa).map((p) => ({ nimi: p.tagi ?? p.nimi, href: p.href })),
  };
}

/** Viikon visa ja neljä kuvaa, jotka eivät ole siinä mukana. */
export async function haeViikko() {
  const vv = await getViikkovisa();
  if (!vv) return null;
  const idt = new Set(vv.kuvaIdt);
  const kuvat = await Promise.all(["rakennukset", "liput", "vaakunat", "linnut"].map((t) => kuvavisanKansi(t, idt)));
  return { info: viikkoInfo(vv.vuosi, vv.viikko), kuvia: vv.kuvaIdt.length, kuvat: kuvat.flatMap((k) => (k ? [{ src: k.src, sovitus: k.sovitus }] : [])) };
}

/** Aiheen viivakuva luettelosivun kortilla (24 × 24). */
export const KUVAVISAN_VIIVAT: Record<string, string> = {
  liput: "M5 21V4h13l-3 4.5 3 4.5H5",
  vaakunat: "M5 4h14v7c0 5-3.5 8-7 10-3.5-2-7-5-7-10zM5 10h14M12 4v17",
  linnut: "M4 12c3 0 5-6 10-6a4 4 0 0 1 4 3l3 1-3 1.5c0 5-4 8.5-9 8.5H4c3-1 4-3 4-4.5-2-.3-3.5-1.5-4-3.5zM14.5 9.5v.1",
  elaimet: "M12 12c-3 0-5.5 3-5.5 5.5 0 1.8 1.4 2.5 2.8 2.5 1 0 1.7-.5 2.7-.5s1.7.5 2.7.5c1.4 0 2.8-.7 2.8-2.5C17.5 15 15 12 12 12zM5 9.5V11M9 5v2.5M15 5v2.5M19 9.5V11",
  maalaukset: "M4 5h16v14H4zM7 15.5l3.2-3.5 2.3 2.3L15 11.5l2.5 3M9 9v.1",
  rakennukset: "M4 21h16M5 18h14M7 18v-7M12 18v-7M17 18v-7M4 11h16L12 4z",
  henkilot: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 21c.5-4 3.5-6 7-6s6.5 2 7 6",
  kasvit: "M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 8-8 7zM12 15.5c0-3-2.5-5.5-7-5.5 0 4 2.5 6 7 5.5z",
};
export const MAAPALLO = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.5 3 3.5 15 0 18M12 3c-3.5 3-3.5 15 0 18";
