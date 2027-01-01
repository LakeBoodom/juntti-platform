// TIETOPELIT-HUBIN DATA, vain palvelimella: kärjen aihe ja pelit, pelimuotojen kortit aiheriveineen ja luvut. Sama peli on sivulla kerran:
// kärjen aihe jätetään pois pelimuodon kortista ja aiheriviltä.
import { ajankohtaiset, type Ajankohtainen } from "@/lib/ajankohtaista";
import { kaksiTotta } from "@/lib/luontopelit";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { haastePromo, tuplaPromo, yhdistaPromo } from "@/lib/promo/data";
import { jarjestaPromo } from "@/lib/promo/jarjesta";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { kumpiHaaste } from "@/lib/visa2/data";
import { muodonAiheet, pelimaarat, type PeliAihe } from "./aiheet";
import { TIETOPELIT, type MuotoAvain, type Tietopelimuoto } from "./muodot";

/** Kärjen korttien määrä: pelimääräsäännön mukaan 3–4, puhelimessa enintään kolme. */
const KARJESSA = 3;
const AIHERIVILLA = 3;

/** Pelikortti aiheesta. null = aiheesta ei saada tänään korttia. */
export const aiheenPromo = (muoto: MuotoAvain, a: PeliAihe, iso: string): Promise<Pelipromo | null> =>
  kerranPaivassa(["tietopelit-v1", muoto, a.avain, iso], async () => {
    switch (muoto) {
      case "kumpi": { const k = await kumpiHaaste(a.avain, iso); return k && haastePromo(k); }
      case "yhdista": return yhdistaPromo(a.avain, iso);
      case "jarjesta": return jarjestaPromo(a.avain, iso);
      case "tupla": return tuplaPromo(a.nimi, a.href);
      case "kaksi-totta": { const k = await kaksiTotta(paivaIndeksi(iso), a.avain as Parameters<typeof kaksiTotta>[1]); return k && haastePromo(k); }
    }
  });

type Aiheet = Record<MuotoAvain, PeliAihe[]>;
type KarjenPeli = { muoto: MuotoAvain; aihe: PeliAihe; promo: Pelipromo };
export type Karki = Ajankohtainen & { pelit: KarjenPeli[] };

async function karjenPelit(kokoelma: string, aiheet: Aiheet, iso: string): Promise<KarjenPeli[]> {
  const pelit: KarjenPeli[] = [];
  for (const { avain: muoto } of TIETOPELIT) {
    if (pelit.length === KARJESSA) break;
    for (const aihe of aiheet[muoto].filter((a) => a.kokoelma === kokoelma)) {
      const promo = await aiheenPromo(muoto, aihe, iso);
      if (promo) { pelit.push({ muoto, aihe, promo }); break; }
    }
  }
  return pelit;
}

/** Ensimmäinen aihe, josta saadaan täysi rivi. */
async function haeKarki(aiheet: Aiheet, iso: string): Promise<Karki | null> {
  for (const a of await ajankohtaiset(iso)) {
    if (TIETOPELIT.filter((m) => aiheet[m.avain].some((x) => x.kokoelma === a.kokoelma)).length < KARJESSA) continue;
    const pelit = await karjenPelit(a.kokoelma, aiheet, iso);
    if (pelit.length === KARJESSA) return { ...a, pelit };
  }
  return null;
}

export type MuodonOsio = { muoto: Tietopelimuoto; aihe: PeliAihe; promo: Pelipromo; aiheet: PeliAihe[]; maara: number };

export async function haeTietopelit(iso: string): Promise<{ karki: Karki | null; muodot: MuodonOsio[]; peleja: number }> {
  const [maarat, ...listat] = await Promise.all([pelimaarat(iso), ...TIETOPELIT.map((m) => muodonAiheet(m.avain, iso))]);
  const aiheet = Object.fromEntries(TIETOPELIT.map((m, i) => [m.avain, listat[i]])) as Aiheet;
  const karki = await haeKarki(aiheet, iso);
  const muodot = await Promise.all(TIETOPELIT.map(async (muoto): Promise<MuodonOsio | null> => {
    const kaytetty = karki?.pelit.find((p) => p.muoto === muoto.avain)?.aihe.avain;
    const vapaat = muoto.aiheet.flatMap((a) => aiheet[muoto.avain].filter((x) => x.avain === a && x.avain !== kaytetty));
    for (const aihe of vapaat) {
      const promo = await aiheenPromo(muoto.avain, aihe, iso);
      if (promo) return { muoto, aihe, promo, aiheet: vapaat.filter((x) => x !== aihe).slice(0, AIHERIVILLA), maara: maarat[muoto.avain] };
    }
    return null;
  }));
  return { karki, muodot: muodot.filter((m): m is MuodonOsio => !!m), peleja: Object.values(maarat).reduce((s, n) => s + n, 0) };
}
