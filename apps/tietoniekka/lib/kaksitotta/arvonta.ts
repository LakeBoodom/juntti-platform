// KAKSI TOTTA, YKSI TARUA — kierroksen arvonta siemenestä (sama siemen → sama kierros, jaettu linkki).
// Kortin kolme väitettä tulevat saman aiheen eri ryhmistä, jotta tosi väite ei paljasta tarua. Kortit järjestetään
// tarun tason mukaan helpoimmasta vaikeimpaan (visojen sääntö: helpommasta vaikeampaan).
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import type { KtAihe, KtData, KtFakta, KtKortti, KtVaite } from "./tyypit";

export const KIERROS = 10;

/** Aiheen yksi kortti: taru ja kaksi totta eri ryhmistä. null, jos aiheesta ei saa korttia. */
function kortti(a: KtAihe, rng: () => number, taruId?: string): KtKortti | null {
  const tarut = sekoitaSiemenella(a.faktat.filter((f) => f.taru && (!taruId || f.id === taruId)), rng);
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

/** Kierros: KIERROS eri aihetta. null, jos dataa ei riitä. `alku` = valmiiksi annettu ensimmäinen kortti (kokoelman
 *  banneri, ?kortti=): se pysyy ensimmäisenä, ja loput arvotaan muista kuin sen aiheesta ja siihen liittyvistä. */
export function arvoKierros(data: KtData, teema: string, siemenTeksti: string, n = KIERROS, alku?: KtKortti): KtKortti[] | null {
  const rng = siemen(`kt-${teema}-${siemenTeksti}`);
  const kortit: Array<{ k: KtKortti; taso: number }> = [];
  const estetyt = new Set<string>();
  for (const a of data.aiheet) for (const b of a.liittyy ?? []) estetyt.add(`${a.id}|${b}`).add(`${b}|${a.id}`);
  if (alku) {
    const muut = arvoKierros({ aiheet: data.aiheet.filter((a) => a.id !== alku.aihe && !estetyt.has(`${alku.aihe}|${a.id}`)) }, teema, siemenTeksti, n - 1);
    return muut ? [alku, ...muut] : null;
  }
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

/* ─── Kokoelman banneri (Heikki 8.12.2026, CD "Euroviisuhub – pelimuotojen bannerit") ─────────────────────────────
   Hubissa näkyy oikea kortti; väitteen napautus avaa pelin samalla kortilla ja valinta tehtynä
   (?kortti=<tarun fakta-id>&valinta=1–3). Kortti rakennetaan tarun faktasta aina samoin, joten linkki ei tarvitse muuta. */

/** Kortti, jonka taru on annettu fakta: tosiväitteet ja järjestys siemenestä faktan id:stä (sama kaikkialla). */
export function korttiFaktasta(data: KtData, faktaId: string): KtKortti | null {
  const a = data.aiheet.find((x) => x.faktat.some((f) => f.id === faktaId && f.taru));
  if (!a) return null;
  return kortti(a, siemen(`kt-kortti-${faktaId}`), faktaId);
}

/** Päivän bannerikortti: sama kaikille koko Helsingin päivän. Vain tasot 1–2 (banneri on houkutin, ei vaikein kortti). */
export function paivanKortti(data: KtData, teema: string, paivaIso: string): KtKortti | null {
  const ehdokkaat = data.aiheet.flatMap((a) => a.faktat.filter((f) => f.taru && f.taso <= 2).map((f) => f.id));
  const rng = siemen(`kt-paiva-${teema}-${paivaIso}`);
  for (const id of sekoitaSiemenella(ehdokkaat, rng)) {
    const k = korttiFaktasta(data, id);
    if (k) return k;
  }
  return null;
}

/* ─── Pelikortti kokoelmassa (Heikki 14.12.2026) ─────────────────────────────────────────────────────────────────────
   Kortissa luettava nopeasti: lyhyet väitteet. Pelkkä väärä vuosiluku ei houkuttele. */
const VAITE_MAX = 84, VAITTEET_MAX = 205;
const VUOSI = /vuo(nna|desta) \d{4}/;

/** Kaikki pelikorttiin sopivat kortit vakaassa järjestyksessä: päivän kortti = listan kohta päivän numerosta, joten sama
 *  kortti ei toistu ennen kuin lista on käyty läpi. Saman aiheen kortit erillään: kierros kerrallaan yksi kustakin aiheesta. */
export function lyhyetKortit(data: KtData, siemenTeksti: string): KtKortti[] {
  const jono = sekoitaSiemenella(
    data.aiheet.flatMap((a) => a.faktat.filter((f) => f.taru && f.taso <= 2 && !VUOSI.test(f.taru)).map((f) => f.id)),
    siemen(siemenTeksti),
  ).flatMap((id) => korttiFaktasta(data, id) ?? [])
    .filter((k) => k.vaitteet.every((v) => v.teksti.length <= VAITE_MAX) && k.vaitteet.reduce((s, v) => s + v.teksti.length, 0) <= VAITTEET_MAX);
  const nahty = new Map<string, number>();
  return jono
    .map((k) => { const n = nahty.get(k.aihe) ?? 0; nahty.set(k.aihe, n + 1); return { k, n }; })
    .sort((a, b) => a.n - b.n)
    .map((x) => x.k);
}
