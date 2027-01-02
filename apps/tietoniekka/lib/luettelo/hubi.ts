// LUETTELOSIVUN SISÄLTÖ (Heikki 2.1.2027, CC-brief 2), vain palvelimella: jokaiselle aiheelle kuva, esimerkkikysymys ja oikea ensimmäinen
// tehtävä, ja ryhmät, joissa yksi aihe on auki. Aiheet tulevat luettelosta (lib/tietopelit/aiheet.ts), joten uusi aihe tai pakka näkyy
// ilman koodia. Avoin aihe vaihtuu päivittäin. Tehtävässä ei ole oikeaa vastausta (lib/seuraavapeli/tyypit.ts).
import { ajankohtaiset } from "@/lib/ajankohtaista";
import { haeIkaPakka } from "@/lib/jarjesta/hub";
import { haePakka } from "@/lib/jarjesta/pakat";
import { riviPeli } from "@/lib/jarjesta/rivipeli";
import { paivanSiemen } from "@/lib/jarjesta/rivit";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { aiheTeemalle } from "@/lib/kumpi15/aiheet";
import { parinLaatat } from "@/lib/kumpi15/laatat";
import { arvoPaivan } from "@/lib/kumpi/sivu";
import { pieniKuva } from "@/lib/pieniKuva";
import { muisti } from "@/lib/seuraavapeli/data";
import { jarjestaEhdokas, kumpiEhdokas, tuplaEhdokas, yhdistaEhdokas, type Hetki } from "@/lib/seuraavapeli/tietopelit";
import type { Ehdokas, Kuva } from "@/lib/seuraavapeli/tyypit";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { teema as tuplaTeema } from "@/lib/tuplaTaiKuitti";
import type { PeliAihe, RyhmaAvain } from "@/lib/tietopelit/aiheet";
import type { MuotoAvain } from "@/lib/tietopelit/muodot";

export type HubiAihe = {
  avain: string;
  nimi: string;
  href: string;
  /** null = aiheella ei ole omaa kuvaa (kortissa on aiheen kuvake). */
  kuva: Kuva | null;
  /** Esimerkkikysymys aiheen omasta sisällöstä. */
  kysymys: string | null;
  ehdokas: Ehdokas | null;
  /** Tupla tai kuitti: aiheen oma väri. */
  vari?: string;
  /** Kuvassa on yksi henkilö: levennetyssä kortissa kuva on tekstin vieressä. */
  pysty?: boolean;
};
export type HubiRyhma = { id: string; otsikko: string; auki: HubiAihe | null; kortit: HubiAihe[] };

/** Kokoelmat, joiden kuva ei ole /20/etusivu/aihe-<kokoelma>.webp. */
const KOKOELMAN_KUVA: Record<string, string> = {
  matkakohteet: "/20/etusivu/coll-maantieto.webp", vaalit: "/20/vaalit/pakat/eduskuntaryhmat.webp", nostalgia: "/20/nostalgia/jarjesta-nostalgia-tv-sarjat.webp",
};
/** Kohdistus, kun keskeltä rajattu leikkaisi kasvot tai pääaiheen. */
const KOHDISTUS: Record<string, string> = {};
const HENKILOT = "/20/henkilot/";
const kuvana = (src: string): Kuva => ({ src, pos: KOHDISTUS[src] ?? (src.startsWith(HENKILOT) ? "50% 18%" : undefined) });

function aiheenKuva(muoto: MuotoAvain, a: PeliAihe): Kuva | null {
  if (muoto === "jarjesta") { const src = haeIkaPakka(a.avain)?.kuva ?? haePakka(a.avain)?.korttikuva; return src ? kuvana(src) : null; }
  if (!a.kokoelma) return null;
  const oma = KOKOELMAN_KUVA[a.kokoelma], yleinen = `/20/etusivu/aihe-${a.kokoelma}.webp`;
  /* Uuden kokoelman kuva otetaan käyttöön, kun siitä on kevyt kopio (scripts/pienet-kuvat.py). */
  return oma ? kuvana(oma) : pieniKuva(yleinen) !== yleinen ? kuvana(yleinen) : null;
}

const hae = (muoto: MuotoAvain, a: PeliAihe, h: Hetki): Promise<Ehdokas | null> => {
  const aihe = muoto === "kumpi" || muoto === "yhdista" ? aiheTeemalle(a.avain) : null;
  switch (muoto) {
    case "kumpi": return aihe ? kumpiEhdokas(aihe, h) : Promise.resolve(null);
    case "yhdista": return aihe ? yhdistaEhdokas(aihe, h) : Promise.resolve(null);
    /* Sama päivän rivi kuin promoissa. */
    case "jarjesta": return jarjestaEhdokas(a.avain, a.nimi, paivanSiemen(a.avain, h.iso));
    case "tupla": return tuplaEhdokas(a, h);
    case "kaksi-totta": return Promise.resolve(null);
  }
};

function esimerkki(muoto: MuotoAvain, avain: string, e: Ehdokas | null): string | null {
  if (!e || !("kysymys" in e.tehtava)) return null;
  /* Järjestä: kysymys kokonaisena kortin nimen kanssa ("Milloin Martti Suosalo syntyi?"). */
  return e.tehtava.laji === "rivi" ? (riviPeli(avain)?.kysymys ?? e.tehtava.kysymys).replace("{n}", e.tehtava.uusi.nimi) : e.tehtava.kysymys;
}

/** Aiheet kuvineen ja tehtävineen. Sama kuva on sivulla kerran: toistuva jää pois. */
export async function hubinAiheet(muoto: MuotoAvain, aiheet: PeliAihe[], iso: string): Promise<(HubiAihe & Pick<PeliAihe, "kokoelma" | "ryhma">)[]> {
  const h = { iso, leima: iso.replaceAll("-", "") }, m = muisti(h), kuvat = new Set<string>();
  const ehdokkaat = await Promise.all(aiheet.map((a) => m(`hubi:${muoto}:${a.avain}`, () => hae(muoto, a, h))));
  return aiheet.map((a, i) => {
    const k = aiheenKuva(muoto, a), toistuu = !!k && kuvat.has(k.src);
    if (k) kuvat.add(k.src);
    return { avain: a.avain, nimi: a.nimi, href: a.href, kokoelma: a.kokoelma, ryhma: a.ryhma, kuva: toistuu ? null : k, pysty: !!k?.src.startsWith(HENKILOT), kysymys: esimerkki(muoto, a.avain, ehdokkaat[i]), ehdokas: ehdokkaat[i], ...(muoto === "tupla" && { vari: tuplaTeema(a.avain)?.accent }) };
  });
}

/** Päivittäin vaihtuva valinta niistä, joilla on tehtävä. */
export function paivanValinta<T extends { ehdokas: Ehdokas | null }>(l: T[], iso: string, siirto = 0): T | null {
  const pelattavat = l.filter((a) => a.ehdokas);
  return pelattavat.length ? pelattavat[(paivaIndeksi(iso) + siirto) % pelattavat.length] : null;
}

const RYHMAT: Partial<Record<RyhmaAvain, string>> = {
  urheilu: "Urheilu", viihde: "Viihde", henkilot: "Tunnetut suomalaiset", politiikka: "Politiikka", tiede: "Tiede ja teknologia", suomi: "Suomi ja maailma",
};

/** Ryhmä, jossa päivän aihe on auki ja muut ovat kortteina. */
export const avaaRyhma = (id: string, otsikko: string, aiheet: HubiAihe[], iso: string, ensin: HubiAihe[] = [], siirto = 0): HubiRyhma => {
  const auki = paivanValinta(ensin, iso) ?? paivanValinta(aiheet, iso, siirto);
  return { id, otsikko, auki, kortit: aiheet.filter((a) => a !== auki) };
};

/** Ryhmät sivun järjestyksessä. Ajankohtaiset aiheet ovat omana ryhmänään, kun niitä on vähintään kaksi; yksi ajankohtainen aihe pysyy
 *  ryhmässään, mutta on siellä auki (ei yhden aiheen ryhmää). */
export async function hubinRyhmat(aiheet: Awaited<ReturnType<typeof hubinAiheet>>, iso: string): Promise<HubiRyhma[]> {
  const nyt = (await ajankohtaiset(iso)).filter((a) => a.nyt && aiheet.some((x) => x.kokoelma === a.kokoelma));
  const nostot = nyt.flatMap((n) => aiheet.filter((a) => a.kokoelma === n.kokoelma)), oma = nostot.length > 1;
  const nimet = nyt.map((n) => { const s = kokoelmaKortti(n.kokoelma)?.nimi ?? n.otsikko; return s === s.toUpperCase() ? s : s[0].toLowerCase() + s.slice(1); });
  return [
    ...(oma ? [avaaRyhma("ajankohtaista", `Nyt: ${nimet.join(nimet.length > 2 ? ", " : " ja ")}`, nostot, iso)] : []),
    ...(Object.entries(RYHMAT) as [RyhmaAvain, string][]).flatMap(([r, otsikko], i) => {
      const omat = aiheet.filter((a) => a.ryhma === r && !(oma && nostot.includes(a)));
      return omat.length ? [avaaRyhma(r, otsikko, omat, iso, oma ? [] : nostot.filter((n) => omat.includes(n)), i)] : [];
    }),
  ];
}

const VIIKONPAIVAT = ["su", "ma", "ti", "ke", "to", "pe", "la"];

/** Päivän Kumpi?: kierroksen ensimmäinen kysymys. Osoitteen pvm estää vastauksen siirtymisen seuraavan päivän kierrokseen. */
export async function paivanKumpi(iso: string): Promise<Ehdokas | null> {
  const kysymykset = await arvoPaivan(iso), q = kysymykset?.[0];
  if (!kysymykset || !q) return null;
  const [, kk, pv] = iso.split("-").map(Number), [a, b] = q.vaihtoehdot;
  return {
    avain: "kumpi:paivan", nimi: "Päivän Kumpi?", href: `/kumpi/paivan?pvm=${iso}`, merkki: "Päivän Kumpi?", laskuri: `${VIIKONPAIVAT[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kk}. · 1/${kysymykset.length}`,
    tehtava: { laji: "kumpi", kysymys: q.lause, kohteet: [a.nimi, b.nimi], laatat: await parinLaatat(q, null), ikoni: null },
  };
}
