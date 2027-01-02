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
