// KOKEILE HETI (Heikki 1.1.2027), vain palvelimella: etusivun neljä pelikorttia. Kumpi? ja Yhdistä aina, aihe vaihtuu päivittäin, ja
// kaksi älypeliä, joiden pari vaihtuu päivittäin. Kierto lasketaan päivästä ilman arvontaa, joten sivu pysyy välimuistissa.
import { ajankohtaiset } from "@/lib/ajankohtaista";
import { hubinPelit } from "@/lib/alypelit/paiva";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { muodonAiheet, type PeliAihe } from "@/lib/tietopelit/aiheet";
import { aiheenPromo } from "@/lib/tietopelit/hubi";
import { alypeliPromo } from "./alypelit";
import type { Pelipromo } from "./tyypit";

/** Osiota ei näytetä, jos kortteja on vähemmän. */
const VAHINTAAN = 3;
const ALYPELEJA = 2;
/** Varalla olevat aiheet alkavat näin monen päivän päästä, jotta varalle otettu aihe ei ole myös huomisen aihe. */
const VARAN_VALI = 5;

const kierra = <T,>(l: T[], n: number): T[] => l.map((_, i) => l[(i + n) % l.length]);

/** Aiheet kokeilujärjestyksessä. `karki` = ajankohtainen kokoelma tälle päivälle, `muualla` = ajankohtainen muina päivinä. */
export function paivanAiheet<T extends Pick<PeliAihe, "kokoelma">>(aiheet: T[], n: number, karki: string | null, muualla: string | null): T[] {
  const vuoro = [...new Set([...kierra(aiheet, n).slice(0, 1), ...kierra(aiheet, n + VARAN_VALI)])];
  const ensin = karki ? vuoro.filter((a) => a.kokoelma === karki) : [];
  const viimeisena = !karki && muualla ? vuoro.filter((a) => a.kokoelma === muualla) : [];
  return [...ensin, ...vuoro.filter((a) => !ensin.includes(a) && !viimeisena.includes(a)), ...viimeisena];
}

/** Parit listan päistä sisäänpäin. Parittoman listan keskimmäinen saa parikseen ensimmäisen. */
export const alypelienParit = <T,>(pelit: T[]): T[][] =>
  Array.from({ length: Math.ceil(pelit.length / 2) }, (_, i) => [...new Set([pelit[i], pelit[pelit.length - 1 - i], pelit[0]])].slice(0, ALYPELEJA));

/** Ensimmäinen aihe, josta saadaan kortti. Toisen pelin aihe kelpaa vain, jos muuta ei ole. */
async function aiheenKortti(muoto: "kumpi" | "yhdista", aiheet: PeliAihe[], iso: string, varattu?: PeliAihe) {
  const sama = (a: PeliAihe) => !!varattu && (a.avain === varattu.avain || (!!a.kokoelma && a.kokoelma === varattu.kokoelma));
  for (const aihe of [...aiheet.filter((a) => !sama(a)), ...aiheet.filter(sama)]) {
    const promo = await aiheenPromo(muoto, aihe, iso).catch(() => null);
    if (promo) return { aihe, promo };
  }
  return null;
}

/** Kumpi? ja Yhdistä kokoelman omasta aiheesta (Heikki 1.1.2027): tuloksen Kokeile heti käyttää näitä päivän kierron aiheen sijaan. */
export async function omanAiheenPelit(kokoelma: string, iso: string): Promise<Pelipromo[]> {
  const n = paivaIndeksi(iso);
  const kortit = await Promise.all((["kumpi", "yhdista"] as const).map(async (muoto) => aiheenKortti(muoto, kierra((await muodonAiheet(muoto, iso)).filter((a) => a.kokoelma === kokoelma), n), iso)));
  return kortit.flatMap((k) => k?.promo ?? []);
}

/** `pois` = pelit, jotka ovat tänään Päivän peleissä, `lahde` = paikka älypelien mittaukseen. Tyhjä lista = osiota ei näytetä. */
export async function kokeileHeti(iso: string, pois: string[], lahde = "kokeile"): Promise<Pelipromo[]> {
  const n = paivaIndeksi(iso);
  const [kumpi, yhdista, nyt] = await Promise.all([muodonAiheet("kumpi", iso), muodonAiheet("yhdista", iso), ajankohtaiset(iso).catch(() => [])]);
  /* Ajankohtainen aihe vuorottelee: joka toinen päivä Kumpi?-pelissä, joka toinen Yhdistä-pelissä. */
  const karki = nyt.find((a) => a.nyt)?.kokoelma ?? null;
  const k = await aiheenKortti("kumpi", paivanAiheet(kumpi, n, n % 2 ? karki : null, karki), iso);
  /* Yhdistä kulkee samaa listaa puolen kierroksen päässä. */
  const y = await aiheenKortti("yhdista", paivanAiheet(yhdista, n + Math.floor(yhdista.length / 2), n % 2 ? null : karki, karki), iso, k?.aihe);

  const pelit = hubinPelit(iso).filter((p) => !pois.includes(p));
  const parit = alypelienParit(pelit), pari = parit.length ? parit[n % parit.length] : [];
  const aly: Pelipromo[] = [];
  for (const peli of [...pari, ...pelit.filter((p) => !pari.includes(p))]) {
    if (aly.length === ALYPELEJA) break;
    const promo = await alypeliPromo(peli, iso, lahde).catch(() => null);
    if (promo) aly.push(promo);
  }
  const kortit = [k?.promo, y?.promo, ...aly].filter((p): p is Pelipromo => !!p);
  return kortit.length < VAHINTAAN ? [] : kortit;
}
