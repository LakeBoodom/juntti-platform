// KAKSI TOTTA, YKSI TARUA — kierroksen arvonta siemenestä (sama siemen → sama kierros, jaettu linkki).
// Kortin kolme väitettä tulevat saman aiheen eri ryhmistä, jotta tosi väite ei paljasta tarua. Kortit järjestetään
// tarun tason mukaan helpoimmasta vaikeimpaan (visojen sääntö: helpommasta vaikeampaan).
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import type { KtAihe, KtData, KtFakta, KtKortti, KtVaite } from "./tyypit";

export const KIERROS = 10;

/** Aiheen yksi kortti: taru ja kaksi totta eri ryhmistä. null, jos aiheesta ei saa korttia. */
function kortti(a: KtAihe, rng: () => number): KtKortti | null {
  const tarut = sekoitaSiemenella(a.faktat.filter((f) => f.taru), rng);
  for (const t of tarut) {
    const tosiVaitteet: KtFakta[] = [];
    const kaytetyt = new Set([t.ryhma]);
    for (const f of sekoitaSiemenella(a.faktat, rng)) {
      if (f.id === t.id || kaytetyt.has(f.ryhma)) continue;
      tosiVaitteet.push(f);
      kaytetyt.add(f.ryhma);
      if (tosiVaitteet.length === 2) break;
    }
    if (tosiVaitteet.length < 2) continue;
    const vaitteet: KtVaite[] = sekoitaSiemenella(
      [{ teksti: t.taru!, tosi: false, oikaisu: t.tosi }, ...tosiVaitteet.map((f) => ({ teksti: f.tosi, tosi: true }))],
      rng,
    );
    return {
      aihe: a.id,
      nimi: a.nimi,
      tarkenne: a.tarkenne,
      vaitteet: vaitteet as [KtVaite, KtVaite, KtVaite],
      taru: vaitteet.findIndex((v) => !v.tosi) as 0 | 1 | 2,
      faktaId: t.id,
    };
  }
  return null;
}

/** Kierros: KIERROS eri aihetta. null, jos dataa ei riitä. */
export function arvoKierros(data: KtData, teema: string, siemenTeksti: string, n = KIERROS): KtKortti[] | null {
  const rng = siemen(`kt-${teema}-${siemenTeksti}`);
  const kortit: Array<{ k: KtKortti; taso: number }> = [];
  const estetyt = new Set<string>();
  for (const a of data.aiheet) for (const b of a.liittyy ?? []) estetyt.add(`${a.id}|${b}`).add(`${b}|${a.id}`);
  for (const a of sekoitaSiemenella(data.aiheet, rng)) {
    if (kortit.some((x) => estetyt.has(`${x.k.aihe}|${a.id}`))) continue;
    const k = kortti(a, rng);
    if (!k) continue;
    kortit.push({ k, taso: a.faktat.find((f) => f.id === k.faktaId)!.taso });
    if (kortit.length === n) break;
  }
  if (kortit.length < n) return null;
  return kortit.map((x, i) => ({ ...x, i })).sort((a, b) => a.taso - b.taso || a.i - b.i).map((x) => x.k);
}
