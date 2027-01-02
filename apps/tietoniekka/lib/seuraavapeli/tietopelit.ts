// SEURAAVA PELI — Tietopelien tehtävät, vain palvelimella. Jokainen tehtävä on sen pelin ensimmäinen, jonka linkki avaa (sama sarja).
import { lyhytRivi } from "@/lib/jarjesta/lyhytRivi";
import { ALOITUS, JARJESTA_HREF, riviPeli } from "@/lib/jarjesta/rivipeli";
import { arvoRivi } from "@/lib/jarjesta/rivit";
import { arvoKierros } from "@/lib/kaksitotta/arvonta";
import { KT_TEEMAT } from "@/lib/kaksitotta/teemat";
import { kaudella } from "@/lib/kausi";
import { AIHEET, HARRY_POTTER, aiheTeemalle, pelinOsoite, type Aihe } from "@/lib/kumpi15/aiheet";
import { peliPari } from "@/lib/kumpi15/laatat";
import { PAREJA } from "@/lib/kumpi15/mitalit";
import { muutAiheet } from "@/lib/kumpi15/muutAiheet";
import { PAIVAN_AIHE, nostoKysymys } from "@/lib/kumpi15/sivu";
import { pelimaarat } from "@/lib/tietopelit/aiheet";
import { muutAiheetJarjestyksessa } from "@/lib/tietopelit/toinenAihe";
import { haeTuplaSarja } from "@/lib/tupla/sarja";
import { TUPLA_SIVU, teema as tuplaTeema } from "@/lib/tuplaTaiKuitti";
import { arvoYhdista, pelattavatAiheet, yhdistaHref } from "@/lib/yhdista/sivu";
import type { Ehdokas, Ryhma } from "./tyypit";

export type Hetki = { iso: string; /** Tunnin leima "2027010214": sama sarja välimuistin ajan. */ leima: string };
type Hae<T> = (avain: string, hae: () => Promise<T | null>) => Promise<T | null>;
/** Yhden aiheen tehtävä kerran tunnissa kaikille (data.ts). */
export type Muisti = Hae<Ehdokas>;

const kaikkiaiheet = (href: string, n: number) => ({ href, teksti: `Kaikki aiheet (${n})` });
const loydetyt = (l: (Ehdokas | null)[]) => l.flatMap((e) => e ?? []);

export async function kumpiEhdokas(a: Aihe, { leima }: Hetki): Promise<Ehdokas | null> {
  const n = await nostoKysymys(a, `jatko-${leima}`);
  if (!n) return null;
  const { laatat, lause, vaihtoehdot: [x, y], mittari } = await peliPari(n.q);
  return {
    avain: `kumpi:${a.slug}`, nimi: a.nimi, href: pelinOsoite(a, { sarja: n.siemen }), merkki: a.nimi, laskuri: `1/${PAREJA}`, kuvio: a.kuvio,
    tehtava: { laji: "kumpi", kysymys: lause, kohteet: [x.nimi, y.nimi], laatat, ikoni: mittari.ikoni },
  };
}

export async function kumpiRyhma(slug: string, h: Hetki, muisti: Muisti): Promise<Ryhma> {
  const kaudenAiheet = AIHEET.filter((a) => a.osat.some((o) => kaudella(o.kausi, h.iso)));
  const jaakiekko = kaudenAiheet.filter((a) => a.slug === "jaakiekko");
  const aihe = slug === "paivan" ? PAIVAN_AIHE : aiheTeemalle(slug) ?? PAIVAN_AIHE;
  const ensin = slug === "paivan" ? [PAIVAN_AIHE] : slug.startsWith("seura-") ? jaakiekko : slug === "kulttuuri" ? [HARRY_POTTER] : [];
  const aiheet = [...new Set([...ensin, ...muutAiheet(aihe, kaudenAiheet), ...(slug === "yleisvisa" || slug === "paivan" ? [] : [PAIVAN_AIHE])])];
  const [ehdokkaat, maarat] = await Promise.all([Promise.all(aiheet.map((a) => muisti(`kumpi:${a.slug}`, () => kumpiEhdokas(a, h)))), pelimaarat(h.iso)]);
  return { muoto: "kumpi", savy: "kumpi", otsikko: "Seuraava Kumpi?", kaikki: kaikkiaiheet("/kumpi", maarat.kumpi), ehdokkaat: loydetyt(ehdokkaat) };
}

export async function yhdistaEhdokas(a: Aihe, { leima }: Hetki): Promise<Ehdokas | null> {
  const sarja = `jatko-${leima}`, era = (await arvoYhdista(a, sarja))?.[0];
  return era ? {
    avain: `yhdista:${a.slug}`, nimi: a.nimi, href: `${yhdistaHref(a)}?sarja=${sarja}`, merkki: a.nimi, laskuri: `1/${PAREJA}`, kuvio: a.kuvio,
    tehtava: { laji: "yhdista", kysymys: era.kysymys, kuvana: era.kuvana, kohteet: era.kohteet.map(({ nimi, kuva }) => ({ nimi, kuva })), faktat: era.faktat.map(({ teksti, kuva }) => ({ teksti, kuva })) },
  } : null;
}

export async function yhdistaRyhma(slug: string, h: Hetki, muisti: Muisti): Promise<Ryhma> {
  const pelattavat = await pelattavatAiheet(), aihe = aiheTeemalle(slug) ?? PAIVAN_AIHE;
  const yleis = pelattavat.filter((a) => a === PAIVAN_AIHE && a !== aihe);
  const ehdokkaat = await Promise.all([...new Set([...muutAiheet(aihe, pelattavat), ...yleis])].map((a) => muisti(`yhdista:${a.slug}`, () => yhdistaEhdokas(a, h))));
  return { muoto: "yhdista", savy: "yhdista", otsikko: "Seuraava Yhdistä", kaikki: kaikkiaiheet("/yhdista", pelattavat.length), ehdokkaat: loydetyt(ehdokkaat) };
}

export async function jarjestaEhdokas(slug: string, nimi: string, siemen: string): Promise<Ehdokas | null> {
  const peli = riviPeli(slug), kortit = peli ? await arvoRivi(slug, siemen) : [];
  const r = lyhytRivi(kortit.map((k) => k.id)), uusi = kortit[ALOITUS];
  if (!peli || !uusi || !r) return null;
  const rivi = kortit.slice(0, ALOITUS).sort((a, b) => a.arvo - b.arvo);
  return {
    avain: `jarjesta:${slug}`, nimi, href: `${peli.href}?r=${r}`, merkki: nimi, laskuri: `1/${kortit.length - ALOITUS}`,
    tehtava: {
      laji: "rivi", /* Nimi on kortissa isona heti kysymyksen alla. */
      kysymys: peli.kysymys.replace(/\s*\{n\}/, ""), uusi: { nimi: uusi.nimi, tarkenne: uusi.tarkenne, kuva: uusi.kuva },
      rivi: rivi.map((k) => ({ nimi: k.nimi, kuva: k.kuva, arvo: k.teksti })),
      paikat: [peli.ennen.replace("{a}", rivi[0].teksti), "Tähän väliin", peli.jalkeen.replace("{a}", rivi[ALOITUS - 1].teksti)],
    },
  };
}

/** slug null = henkilösivun oma rivi: Tunnetut suomalaiset ensin. */
export async function jarjestaRyhma(slug: string | null, h: Hetki, muisti: Muisti): Promise<Ryhma> {
  const [aiheet, maarat] = await Promise.all([muutAiheetJarjestyksessa("jarjesta", slug ?? ""), pelimaarat(h.iso)]);
  const jono = slug ? aiheet : [...aiheet].sort((a, b) => Number(b.avain === "tunnetut-suomalaiset") - Number(a.avain === "tunnetut-suomalaiset"));
  const ehdokkaat = await Promise.all(jono.map((a) => muisti(`jarjesta:${a.avain}`, () => jarjestaEhdokas(a.avain, a.nimi, `jatko-${h.leima}`))));
  return { muoto: "jarjesta", savy: "jarjesta", otsikko: "Seuraava Järjestä", kaikki: kaikkiaiheet(JARJESTA_HREF, maarat.jarjesta), ehdokkaat: loydetyt(ehdokkaat) };
}

const numerot = (l: string[]) => l.map((teksti) => ({ teksti }));

export async function kaksiTottaRyhma(slug: string, { iso, leima }: Hetki): Promise<Ryhma> {
  const auki = await Promise.all(KT_TEEMAT.map(async (t) => t.slug !== slug && t.julkaistu && kaudella(t.kausi, iso) && (await t.auki())));
  const ehdokkaat = KT_TEEMAT.filter((_, i) => auki[i]).map((t): Ehdokas | null => {
    const sarja = `j${leima}`, kortit = arvoKierros(t.data, t.slug, sarja);
    return kortit && {
      avain: `kaksi_totta:${t.slug}`, nimi: t.nimi, href: `/peli/kaksi-totta/${t.slug}?sarja=${sarja}`, merkki: kortit[0].nimi, laskuri: `1/${kortit.length}`,
      tehtava: { laji: "valinta", kysymys: "Mikä näistä on tarua?", vaihtoehdot: numerot(kortit[0].vaitteet.map((v) => v.teksti)), asettelu: "vaitteet" },
    };
  });
  return { muoto: "kaksi-totta", savy: "kaksi-totta", otsikko: "Seuraava Kaksi totta, yksi tarua", kaikki: null, ehdokkaat: loydetyt(ehdokkaat) };
}

export async function tuplaEhdokas(a: { avain: string; nimi: string; href: string }, { iso, leima }: Hetki): Promise<Ehdokas | null> {
  const t = tuplaTeema(a.avain), siemen = `jatko-${leima}`, q = t && (await haeTuplaSarja(t, siemen, iso))?.[0];
  return q ? {
    avain: `tupla:${a.avain}`, nimi: a.nimi, href: `${a.href.split("?")[0]}?sarja=${siemen}`, merkki: a.nimi, laskuri: "1/10",
    tehtava: { laji: "valinta", kysymys: q.kysymys, vaihtoehdot: numerot(q.vaihtoehdot) },
  } : null;
}

export async function tuplaRyhma(slug: string, { iso, leima }: Hetki, muisti: Muisti): Promise<Ryhma> {
  const [aiheet, maarat] = await Promise.all([muutAiheetJarjestyksessa("tupla", slug), pelimaarat(iso)]);
  const ehdokkaat = await Promise.all(aiheet.map((a) => muisti(`tupla:${a.avain}`, () => tuplaEhdokas(a, { iso, leima }))));
  return { muoto: "tupla", savy: "tupla", otsikko: "Seuraava Tupla tai kuitti", kaikki: kaikkiaiheet(TUPLA_SIVU, maarat.tupla), ehdokkaat: loydetyt(ehdokkaat) };
}
