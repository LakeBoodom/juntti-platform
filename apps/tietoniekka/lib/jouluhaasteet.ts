// JOULUPELIEN HAASTEET (Heikki 14.12.2026): Juhlat-sivun pelikorteissa on päivän oikea väitekolmikko, kysymys ja rivi.
// Napautus avaa pelin samasta kohdasta: Kaksi totta (?kortti=&valinta=) ja Kumpi? (?sarja=&valinta=) vastaus annettuna,
// Järjestä (?kohteet=) samalla rivillä. Sama kaikille koko päivän. Kohteet otetaan kauden listasta järjestyksessä, joten sama
// väite tai pari ei toistu ennen kuin lista on käyty läpi. Jos haastetta ei synny, kortti näkyy ilman sitä.
import { sekoitaSiemenella, siemen } from "./jarjesta/siemen";
import { haePaivanRivi } from "./jarjesta/kierros";
import { korttiFaktasta } from "./kaksitotta/arvonta";
import { ktTeema } from "./kaksitotta/teemat";
import type { KtKortti } from "./kaksitotta/tyypit";
import { JOULUN_KYSYMYKSET } from "./kumpi/joulukysymykset";
import { NOSTO_ETULIITE, arvoKierros, visaSiemen } from "./kumpi/sivu";
import { teemaSlugilla } from "./kumpi/teemat";
import type { KumpiKysymys } from "./kumpi/tyypit";
import { pvm } from "./juhlat";
import type { Joulupelit } from "./joulupelit";
import type { PeliHaaste } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";

/** Päivän järjestysnumero kaudella: 1.12. = 0. */
function kaudenPaiva(iso: string): number {
  const [v, kk, pv] = iso.split("-").map(Number);
  return Math.round((pvm(v, kk, pv) - pvm(kk === 12 ? v : v - 1, 12, 1)) / 864e5);
}

/* ─── Kaksi totta, yksi tarua ─── */

/** Kortissa luettava nopeasti: lyhyet väitteet. Pelkkä väärä vuosiluku ei houkuttele. */
const VAITE_MAX = 84, VAITTEET_MAX = 205;
const VUOSI = /vuo(nna|desta) \d{4}/;

export function kaudenKortit(): KtKortti[] {
  const t = ktTeema("joulu");
  if (!t) return [];
  const jono = sekoitaSiemenella(
    t.data.aiheet.flatMap((a) => a.faktat.filter((f) => f.taru && f.taso <= 2 && !VUOSI.test(f.taru)).map((f) => f.id)),
    siemen("joulupelit-kausi"),
  ).flatMap((id) => korttiFaktasta(t.data, id) ?? [])
    .filter((k) => k.vaitteet.every((v) => v.teksti.length <= VAITE_MAX) && k.vaitteet.reduce((s, v) => s + v.teksti.length, 0) <= VAITTEET_MAX);
  /* Saman aiheen kortit erilleen: kierros kerrallaan yksi kustakin aiheesta. */
  const nahty = new Map<string, number>();
  return jono
    .map((k) => { const n = nahty.get(k.aihe) ?? 0; nahty.set(k.aihe, n + 1); return { k, n }; })
    .sort((a, b) => a.n - b.n)
    .map((x) => x.k);
}

/* ─── Kumpi? ─── */

/** Kysymys luonnollisena suomena. Vain laulut ja elokuvat, jotka tunnistaa heti (ei maapareja eikä tapahtumia). null = ei kortin kysymys. */
function kysymys(q: KumpiKysymys): string | null {
  if (q.attr === "song_year") {
    if (q.osat.avain !== "vanhempi" || !q.vaihtoehdot.every((v) => /^(julkaistu|levytetty)/.test(v.arvo))) return null;
    return "Kumpi joululaulu ilmestyi ensin?";
  }
  if (q.attr === "film_year") return "Kumpi elokuva ilmestyi ensin?";
  if (q.attr === "film_box_usd") return "Kumpi elokuva keräsi enemmän lipputuloja?";
  return null;
}

type Kumpi = { siemen: string; kysymys: string; nimet: [string, string] };
const KUMPI_HAKU = 400;

/** Kortissa vain kysymykset, joihin useimmilla on arvaus. */
const KORTIN_VISAT = JOULUN_KYSYMYKSET.filter((v) => v.vaikeus !== "vaikea");

/** Kauden kysymys numero n: joka toinen päivä elokuvien ja laulujen tekijöistä (Heikki 14.12.2026), välipäivinä
 *  ilmestymisvuosi tai lipputulot, laulu ja elokuva vuorotellen. Eri kysymys joka päivä. */
export async function kaudenKumpi(n: number): Promise<Kumpi | null> {
  const t = teemaSlugilla("joulu");
  if (!t) return null;
  if (n % 2 === 1 && KORTIN_VISAT.length) {
    const s = visaSiemen(t.slug, KORTIN_VISAT[((n - 1) / 2) % KORTIN_VISAT.length].id);
    const q = (await arvoKierros(t, s))?.[0];
    if (q) return { siemen: s, kysymys: q.lause, nimet: [q.vaihtoehdot[0].nimi, q.vaihtoehdot[1].nimi] };
  }
  const vali = Math.floor(n / 2), laulu = vali % 2 === 0, nro = Math.floor(vali / 2);
  const loydetyt: Kumpi[] = [], parit = new Set<string>();
  for (let i = 0; i < KUMPI_HAKU && loydetyt.length <= nro; i++) {
    const s = `${NOSTO_ETULIITE}joulu-${i}`;
    const q = (await arvoKierros(t, s))?.[0];
    const teksti = q && kysymys(q);
    if (!q || !teksti || (q.attr === "song_year") !== laulu) continue;
    const nimet: [string, string] = [q.vaihtoehdot[0].nimi, q.vaihtoehdot[1].nimi];
    const pari = [...nimet].sort().join("|");
    if (parit.has(pari)) continue;
    parit.add(pari);
    loydetyt.push({ siemen: s, kysymys: teksti, nimet });
  }
  return loydetyt.length ? loydetyt[nro % loydetyt.length] : null;
}

/* ─── Kortit ─── */

const osoite = (polku: string, p: Record<string, string>) => `${polku}?${new URLSearchParams(p)}`;

export async function haasteet(pelit: Joulupelit, iso: string): Promise<Joulupelit> {
  const n = kaudenPaiva(iso);
  const kortit = await Promise.all(pelit.kortit.map(async (k) => {
    const polku = k.href.split("?")[0];
    let haaste: PeliHaaste | null = null;
    if (k.tyyppi === "kaksi-totta") {
      const kaikki = kaudenKortit(), kt = kaikki[n % Math.max(1, kaikki.length)];
      if (kt) haaste = {
        kysymys: "Mikä näistä on tarua?", href: osoite(polku, { kortti: kt.faktaId }),
        vaihtoehdot: kt.vaitteet.map((v, i) => ({ teksti: v.teksti, href: osoite(polku, { kortti: kt.faktaId, valinta: String(i + 1) }) })),
      };
    } else if (k.tyyppi === "kumpi") {
      const q = await kaudenKumpi(n);
      if (q) haaste = {
        kysymys: q.kysymys, href: osoite(polku, { sarja: q.siemen }),
        vaihtoehdot: q.nimet.map((teksti, i) => ({ teksti, href: osoite(polku, { sarja: q.siemen, valinta: String(i + 1) }) })),
      };
    } else {
      const rivi = await haePaivanRivi(polku.split("/").pop()!, iso);
      if (rivi.length) haaste = {
        kysymys: polku.endsWith("/joululaulut") ? "Laita laulut vanhimmasta uusimpaan" : k.otsikko, href: osoite(polku, { kohteet: rivi.map((r) => r.id).join(",") }),
        rivi: rivi.map((r) => r.name.slice(r.name.indexOf(": ") + 1).trim()),
      };
    }
    return haaste ? { ...k, haaste } : k;
  }));
  return { ...pelit, kortit };
}
