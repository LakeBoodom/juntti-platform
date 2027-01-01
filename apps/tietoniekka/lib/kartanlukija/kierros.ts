// Päivän kolme paikkaa (vain palvelimella: koko paikkalista ei mene selaimeen).
import { haeKaupungit, kaupunkiHref, nayttaaJulkaisemattomat } from "@/lib/kaupunkisivu";
import { KA_ALKU, PISTEET, type KaKierros, type KartanPaikka } from "./kartanlukija";
import { MISTA, TASOT } from "./paikat";

const PV = 86_400_000;
const SUUNNAT = ["pohjoiseen", "koilliseen", "itään", "kaakkoon", "etelään", "lounaaseen", "länteen", "luoteeseen"];

/** Ilmansuunta ensimmäisen viitan kaupungista paikkaan (kartan pohjoinen ylhäällä). */
export function ilmansuunta(p: Pick<KartanPaikka, "nimi" | "viitat">): string {
  const a = PISTEET.get(p.viitat[0][0])!, b = PISTEET.get(p.nimi)!;
  const kulma = (Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI;
  return SUUNNAT[Math.round((kulma + 360) / 45) % 8];
}

/** Kolmikko päivälle: yksi paikka jokaiselta tasolta, helpoimmasta vaikeimpaan. */
export function paivanPaikat(iso: string): KartanPaikka[] {
  const n = Math.round((Date.parse(iso) - Date.parse(KA_ALKU)) / PV);
  return TASOT.map((t) => t[((n % t.length) + t.length) % t.length]);
}

/** Pitkä paikannimi katkeaa kapeassa otsikossa yhdyssanan rajalta ("Uudessa-kaupungissa"). */
const tavut = (t: string) => (t.length < 14 ? t : t.replace(/(kaupungissa|päässä|rannassa|linnassa|kylässä|koskella|salmella)$/, "\u00ad$1"));

export async function kartanlukijaKierros(iso: string): Promise<KaKierros> {
  const kaupungit = await haeKaupungit().catch(() => []);
  const [, kk, pv] = iso.split("-").map(Number);
  return {
    iso, paiva: `${pv}.${kk}.`,
    paikat: paivanPaikat(iso).map((p) => {
      const k = kaupungit.find((x) => x.nimi === p.nimi && (x.julkaistu || nayttaaJulkaisemattomat()));
      return { ...p, inessiivi: tavut(p.inessiivi), suunta: `Mikko on ${MISTA[p.viitat[0][0]]} ${ilmansuunta(p)}.`, kaupunki: k ? { href: kaupunkiHref(k.slug), teksti: `${k.nimi}-visat` } : null };
    }),
  };
}
