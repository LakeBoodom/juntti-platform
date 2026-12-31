// PELIPROMOJEN DATA (brief 27.12.2026), vain palvelimella. Jokainen funktio palauttaa valmiin promon: tekstit
// lib/promo/tekstit.ts:stä, luvut pelistä tai kannasta ja kuva-alueen samasta kierroksesta tai pakasta, jonka kortti avaa.
// null = pelistä ei saada dataa, jolloin korttia ei ole.
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { alyHref } from "@/lib/alypelit/pelit";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import { JK_TEAMS } from "@/lib/jaakiekko";
import { haePakka } from "@/lib/jarjesta/pakat";
import { sekoitaSiemenella, siemen as siemenLuku } from "@/lib/jarjesta/siemen";
import { KIERROS as KAKSI_TOTTA_KIERROS } from "@/lib/kaksitotta/arvonta";
import { ktTeema } from "@/lib/kaksitotta/teemat";
import { kaksiKysymykset, onPilotissa } from "@/lib/henkilohaaste/vaitteet";
import type { KkNosto } from "@/lib/kelikamera/data";
import type { Megavisa } from "@/lib/kokoelmat/runko3/data";
import type { Promo } from "@/lib/kokoelmat/runko3/promot";
import { SEURAT } from "@/lib/kumpi/teemat";
import { aiheOsoitteesta, pelinOsoite, type Aihe } from "@/lib/kumpi15/aiheet";
import { peliPari } from "@/lib/kumpi15/laatat";
import { ERAT, PAREJA } from "@/lib/kumpi15/mitalit";
import { PAIVAN_AIHE, aiheenSeura, arvoPeli } from "@/lib/kumpi15/sivu";
import { ETUSIVUN_PELIMUODOT } from "@/lib/pelimuodot";
import { pieniKuva } from "@/lib/pieniKuva";
import { VUORON_NIMI } from "@/lib/saaniekka/nimet";
import type { SaaKorttiData } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import type { TahdetData } from "@/lib/tahdet/data";
import { SPRINTTI_POLKU, TAHDET, TARINAT, TEEMAVISAT, teemaPolku } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { POTTI, turvassa } from "@/lib/tuplaTaiKuitti";
import { pelattavatAiheet, yhdistaHref, yhdistaNosto } from "@/lib/yhdista/sivu";
import { euroviisuKierros, maaKierros } from "@/lib/vihjepeli/data";
import { EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import { kumpiKohteet } from "./kumpikuvat";
import { jarjestaOtsikko, promoTeksti, PROMOTEKSTIT, REITTILAUSEET, SEURAKYSYMYS, type PromoTekstiAvain } from "./tekstit";
import type { KuvaTiedot, Pelipromo } from "./tyypit";

/** Järjestä-kortin kuva-alueella näkyvät kortit: rivin neljä lyhyintä nimeä, loput numeroituina paikkoina. */
const KORTTEJA = 4;
const nakyvatKortit = (rivi: string[]) => { const lyhyet = [...rivi].sort((a, b) => a.length - b.length).slice(0, KORTTEJA); return rivi.filter((n) => lyhyet.includes(n)); };
const MIKA_MAA_YRITYKSIA = 6;
const KUVAVISAN_KUVIA = 10;
const viimeinen = (polku: string) => polku.split("?")[0].split("/").pop()!;

/** Kumpi?-kortti: pelin ensimmäinen pari, ja vaihtoehdot aloittavat pelin vastaus annettuna. */
async function kumpi15Promo(aihe: Aihe, href: string, kysymys: string): Promise<Pelipromo | null> {
  const sarja = new URLSearchParams(href.split("?")[1]).get("sarja");
  const q = sarja && (await arvoPeli(aihe, sarja))?.[0];
  if (!sarja || !q) return null;
  const [[a, b], { laatat }] = await Promise.all([kumpiKohteet(q, aiheenSeura(aihe)), peliPari(q, aiheenSeura(aihe))]);
  const vastaus = (n: 1 | 2) => pelinOsoite(aihe, { sarja, valinta: String(n) });
  return {
    avain: "kumpi", ...promoTeksti("kumpi15", PAREJA), tagi: aihe.nimi, href,
    kuva: {
      laji: "kumpi15", kysymys, kohteet: [{ nimi: a.nimi, lisa: a.lisa }, { nimi: b.nimi, lisa: b.lisa }], laatat, ikoni: q.mittari.ikoni,
      kuvio: aihe.kuvio, era: ERAT[0], nro: `1/${PAREJA}`, vastaukset: [vastaus(1), vastaus(2)],
    },
  };
}

/** Yhdistä-kortti: aiheen ensimmäinen erä samasta sarjasta, jonka kortti avaa. Yleinen kortti ilman aihetta avaa aiheen valinnan.
 *  null = kokoelma ei ole vielä pelattavissa. */
export async function yhdistaPromo(teema: string, iso: string): Promise<Pelipromo | null> {
  const n = await yhdistaNosto(teema, iso);
  return n && { avain: "yhdista", ...promoTeksti("yhdista", PAREJA), tagi: n.aihe.nimi, href: `${yhdistaHref(n.aihe)}?sarja=${n.siemen}`, kuva: { laji: "yhdista", era: n.nimi, kysymys: n.kysymys, kuvio: n.aihe.kuvio, parit: n.parit } };
}
export async function yhdistaYleinenPromo(iso: string): Promise<Pelipromo | null> {
  const [promo, aiheet] = await Promise.all([yhdistaPromo(PAIVAN_AIHE.slug, iso), pelattavatAiheet()]);
  return promo && { ...promo, avain: "yhdista-yleinen", ...promoTeksti("yhdista-yleinen", aiheet.length), tagi: undefined, href: "/yhdista" };
}

/** Päivän haaste (visa2/data, luontopelit, jouluhaasteet) → promo. Osoite avaa saman kysymyksen, rivin tai väitekolmikon. */
export async function haastePromo({ tyyppi, href, haaste }: PelimuotoKortti): Promise<Pelipromo | null> {
  if (!haaste) return null;
  const aihe = viimeinen(href);
  if (tyyppi === "kumpi") {
    const kumpiAihe = aiheOsoitteesta(haaste.href);
    return kumpiAihe && kumpi15Promo(kumpiAihe, haaste.href, haaste.kysymys);
  }
  if (tyyppi === "jarjesta") {
    const pakka = haePakka(aihe);
    const kortit = haaste.rivi ?? [];
    if (!pakka || !kortit.length) return null;
    return { avain: "jarjesta", ...promoTeksti("jarjesta", kortit.length), tagi: PAKAN_TAGI[pakka.slug] ?? pakka.kortti.otsikko, href: haaste.href, kuva: { laji: "jarjesta", otsikko: jarjestaOtsikko(pakka), kortit: nakyvatKortit(kortit), paikkoja: kortit.length } };
  }
  const vaitteet = haaste.vaihtoehdot?.map((v) => v.teksti) ?? [];
  if (vaitteet.length !== 3) return null;
  return { avain: "kaksi-totta", ...promoTeksti("kaksi-totta", KAKSI_TOTTA_KIERROS), tagi: ktTeema(aihe)?.nimi, href: haaste.href, kuva: { laji: "kaksi-totta", vaitteet } };
}
/** Henkilösivun Kaksi totta, yksi tarua. Kuvassa se kysymys, jonka pisin väite on lyhin. */
export function henkilonKaksiTottaPromo(slug: string, nimi: string, href: string, iso: string): Pelipromo | null {
  if (!onPilotissa(slug)) return null;
  const kysymykset = kaksiKysymykset(slug).map((k) => [...k.todet, k.taru.teksti]);
  const pisin = (v: string[]) => Math.max(...v.map((t) => t.length));
  const [vaitteet] = [...kysymykset].sort((a, b) => pisin(a) - pisin(b));
  return {
    avain: "kaksi-totta", ...promoTeksti("kaksi-totta", kysymykset.length), ...(kysymykset.length === 1 && { tieto: undefined }), tagi: nimi, href,
    kuva: { laji: "kaksi-totta", vaitteet: sekoitaSiemenella(vaitteet, siemenLuku(`henkilo:${slug}:${iso}`)) },
  };
}
/** Aihetunniste, kun pakan kortti.otsikko on pitkä kysymys. */
const PAKAN_TAGI: Record<string, string> = { "uusi-vuosi-alkaa": "Uusivuosi" };

/** Oma seura avaa seuravalinnan: kuvassa kaksi Liiga-seuran paitaa, jotka vaihtuvat päivittäin. */
export function omaSeuraPromo(iso: string): Pelipromo {
  const n = paivaIndeksi(iso) % JK_TEAMS.length;
  const paita = (i: number) => { const t = JK_TEAMS[i % JK_TEAMS.length]; return { nimi: t.name, paita: t.varit }; };
  return { avain: "oma-seura", ...promoTeksti("oma-seura", SEURAT.length), tagi: "Oma seura", href: "/kumpi/seura", kuva: { laji: "kumpi", kysymys: SEURAKYSYMYS, kohteet: [paita(n), paita(n + 1)] } };
}

/** Potti, jossa valinta on tiukin: kahdeksas oikea vastaus. Väärä vastaus jättää turvatason verran. */
const TUPLAN_OIKEITA = 8;
export const tuplaPromo = (aihe: string, href: string): Pelipromo => ({
  avain: "tupla", ...promoTeksti("tupla", POTTI.length), tagi: aihe, href, kuva: { laji: "tupla", potti: POTTI[TUPLAN_OIKEITA - 1], turva: turvassa(TUPLAN_OIKEITA) },
});

/** Päivän maa: siluetti ja ensimmäinen vihje. */
export async function mikaMaaPromo(iso: string, euroviisut = false): Promise<Pelipromo | null> {
  const k = euroviisut ? euroviisuKierros(iso, null) : await maaKierros(iso, null);
  if (!k) return null;
  return {
    avain: "mika-maa", ...promoTeksti("mika-maa", MIKA_MAA_YRITYKSIA), tagi: euroviisut ? "Euroviisut" : undefined, href: euroviisut ? EV_SIVU : MM_SIVU,
    kuva: { laji: "mika-maa", siluetti: k.oikea.siluetti, laatikko: k.oikea.laatikko, vihje: k.vihjeet[0] },
  };
}

export const megavisaPromo = (m: Megavisa): Pelipromo => ({
  avain: "megavisa", ...promoTeksti("megavisa", m.kysymyksia), nimi: m.nimi, href: m.href,
  kuva: { laji: "megavisa", kuva: m.kuva ? { src: pieniKuva(m.kuva, "640"), pos: m.kuvaPos } : null, maara: m.kysymyksia },
});

export const visapakettiPromo = (nimi: string, href: string): Pelipromo => ({ avain: "visapaketti", ...promoTeksti("visapaketti"), nimi, href, kuva: { laji: "visapaketti", nimi } });

const LAJI = (nimi: string) => `/20/promo/lajit/${nimi}.webp`;
const KOHDE = (nimi: string) => `/20/promo/kuvavisat/${nimi}.webp`;
const LIPPU = (maa: string) => `/20/rajanaapurit/liput/${maa}.webp`;
const VAAKUNA = (kaupunki: string) => `/20/vaakunat/${kaupunki}.webp`;
const KUVAVISAT = {
  kuvavisat: { tagi: undefined, href: "/kokoelma/kuvavisat", kuvat: ["/20/kuvavisat/k/liput.webp", "/20/promo/vaakuna.webp", LAJI("punatulkku")] },
  "kuvavisa-linnut": { tagi: "Linnut", href: "/kuvavisa/linnut", kuvat: [LAJI("laulujoutsen"), LAJI("huuhkaja"), LAJI("talitiainen")] },
  "kuvavisa-elaimet": { tagi: "Eläimet", href: "/kuvavisa/elaimet?alue=suomi", kuvat: [LAJI("ilves"), LAJI("hirvi"), LAJI("orava")] },
  "kuvavisa-kasvit": { tagi: "Kasvit ja puut", href: "/kuvavisa/kasvit", kuvat: [LAJI("mustikka"), LAJI("kielo"), LAJI("manty")] },
  "kuvavisa-maalaukset": { tagi: "Maalaukset", href: "/kuvavisa/maalaukset", kuvat: [KOHDE("mona-lisa"), KOHDE("haavoittunut-enkeli"), KOHDE("huuto")] },
  "kuvavisa-rakennukset": { tagi: "Rakennukset", href: "/kuvavisa/rakennukset", kuvat: [KOHDE("eiffel-torni"), KOHDE("colosseum"), KOHDE("big-ben")] },
  "kuvavisa-liput": { tagi: "Liput", href: "/kuvavisa/liput", kuvat: [LIPPU("jpn"), LIPPU("bra"), LIPPU("che")] },
  "kuvavisa-vaakunat": { tagi: "Vaakunat", href: "/kuvavisa/vaakunat", kuvat: [VAAKUNA("tampere"), VAAKUNA("helsinki"), VAAKUNA("oulu")] },
  "aanivisa-linnut": { tagi: "Linnut", href: "/aanivisa/suomen-linnut", kuvat: [LAJI("kaki"), LAJI("mustarastas"), LAJI("peippo")] },
} satisfies Partial<Record<PromoTekstiAvain, { tagi?: string; href: string; kuvat: string[] }>>;
export type KuvavisaAvain = keyof typeof KUVAVISAT;
export const kuvavisaPromo = (avain: KuvavisaAvain): Pelipromo => {
  const { tagi, href, kuvat } = KUVAVISAT[avain];
  return { avain, ...promoTeksti(avain, KUVAVISAN_KUVIA), tagi, href, kuva: { laji: "kuvavisa", kuvat } };
};

/** Karttapelien kuva-alue: samat reitin palat kuin etusivun pelikortin kuvituksessa (PeliKuvitus.tsx). */
export const KETJUT = {
  kuntaliitos: { ketju: ["Kotka", "Kouvola", "Mikkeli"], irto: ["Mäntyharju", "Hamina"] },
  rajanaapurit: { ketju: ["Viro", "Latvia", "Puola"], irto: ["Liettua", "Saksa"] },
  vaalipiiriketju: { ketju: ["Helsinki", "Uusimaa", "Pirkanmaa"], irto: ["Häme", "Satakunta"] },
  junankuljettaja: { ketju: ["Seinäjoki", "Lapua", "Kokkola"], irto: ["Kauhava", "Vaasa"] },
} satisfies Record<string, { ketju: [string, string, string]; irto: string[] }>;
export type Karttapeli = keyof typeof KETJUT;
export function karttapeliPromo(slug: Karttapeli): Pelipromo | null {
  const m = ETUSIVUN_PELIMUODOT.find((p) => p.slug === slug);
  const { nimi: tagi, ...teksti } = promoTeksti("ketju");
  return m ? { avain: slug, ...teksti, lause: REITTILAUSEET[slug], nimi: m.nimi, tagi, href: m.href, kuva: { laji: "ketju", ...KETJUT[slug] } } : null;
}

/** Rakenna rivi: kaksi vuotta rivillä ja seuraava sijoitettava kortti. */
export function riviPromo(t: Tehtava, kokoelma: string): Pelipromo | null {
  if (t.peli !== "rakenna-rivi") return null;
  const [a, b] = t.kohteet.slice(0, 2).sort((x, y) => x.arvo - y.arvo);
  return {
    avain: "rakenna-rivi", ...promoTeksti("rakenna-rivi"), tagi: nostoTeksti(t).otsikko, href: alyHref(t.peli, { t: t.tunniste, l: `kokoelma:${kokoelma}`, paluu: kokoelma }),
    kuva: { laji: "rivi", kohde: t.kohteet[2].nimi, vuodet: [a.teksti, b.teksti] },
  };
}

/** Kahvisudoku: pelin tila (kesken, tehty) tulee selaimesta. */
export const sudokuPromo = (l?: string): Pelipromo => ({
  avain: "kahvisudoku", ...promoTeksti("kahvisudoku"), href: alyHref("kahvisudoku", { l }), kuva: { laji: "sudoku" },
  paivan: { peli: "kahvisudoku", uusi: { kehote: KAHVISUDOKU.kehote.tehty, href: alyHref("kahvisudoku", { uusi: "1", l }) } },
});
/** Sanaetsivä: tila (kesken, tehty) tulee selaimesta kortin propsina. */
export const sanaetsivaPromo = (lahde?: string): Pelipromo => ({
  avain: "sanaetsiva", ...promoTeksti("sanaetsiva"), tilaKehote: { kesken: SANAETSIVA.kehote.kesken, tehty: SANAETSIVA.kehote.tehty }, href: alyHref("sanaetsiva", { l: lahde }), kuva: { laji: "sana" }, paivan: { peli: "sanaetsiva" },
});

type Elavat = { saaniekka: SaaKorttiData | null; kelikamera: KkNosto | null };
/** Sivuston omat promot (mainospaikat, kaista, Tänään kartalla) uudella pohjalla. */
export async function omaPromo(p: Promo, { saaniekka, kelikamera }: Elavat, iso: string): Promise<Pelipromo | null> {
  switch (p.avain) {
    case "aikamatka": return { avain: p.avain, ...promoTeksti("aikamatka"), href: p.href, kuva: { laji: "kuva", kuva: { src: pieniKuva(p.kuva, "640"), pos: p.kuvaPos } } };
    case "kerrostalokyttaaja": return { avain: p.avain, ...promoTeksti("kerrostalokyttaaja"), href: p.href, kuva: { laji: "kerrostalo" } };
    case "tupla": return tuplaPromo(p.lause, p.href);
    case "mika-maa": return mikaMaaPromo(iso);
    case "kelikamera": return {
      avain: p.avain, ...promoTeksti("kelikamera"), href: kelikamera?.href ?? p.href,
      kuva: { laji: "kelikamera", kuva: kelikamera ? { src: kelikamera.src, srcSet: kelikamera.srcSet } : { src: pieniKuva(p.kuva, "640") }, paikat: kelikamera?.muutPaikat ?? null },
    };
    case "saaniekka": return saaniekka && {
      avain: p.avain, ...promoTeksti("saaniekka"), nimi: VUORON_NIMI[saaniekka.slotti], href: saaniekka.href,
      kuva: { laji: "saa", paikat: saaniekka.paikat, lukema: saaniekka.uutinen?.lukema ?? null },
    };
    case "kumpi": case "jarjesta": return p.haaste ? haastePromo({ tyyppi: p.avain, href: p.haaste.href.split("?")[0], otsikko: p.lause, haaste: p.haaste }) : null;
  }
}

/** Tähdet ja legendat: sivun omat pelit (#peli-<nimi>, TahdetKehys). Päivän teemavisa on ensimmäinen teemavisoista. */
export function tahtiPromot({ tahdet }: TahdetData, iso: string): Pelipromo[] {
  const n = paivaIndeksi(iso);
  const arvoitus = arvoitusPaivalle(iso);
  const kasvo = (slug: string): KuvaTiedot | null => (tahdet[slug]?.kuva ? { src: tahdet[slug].kuva!, pos: `50% ${tahdet[slug].kuvaY}%` } : null);
  const alku = n % TEEMAVISAT.length;
  const teemat = [...TEEMAVISAT.slice(alku), ...TEEMAVISAT.slice(0, alku)].flatMap((t): Pelipromo[] => {
    const kuvat = t.kuvat.flatMap((k) => { const kuva = kasvo(k.slug); return kuva ? [{ ...kuva, zoom: k.zoom, pos: k.pos }] : []; });
    if (!kuvat.length || !(t.slug in PROMOTEKSTIT)) return [];
    return [{ avain: `teema-${t.slug}`, ...promoTeksti(t.slug as PromoTekstiAvain, t.kysymykset.length), tagi: t.kategoria, href: teemaPolku(t.slug), ankkuri: t.slug, kuva: { laji: "kasvot", kuvat } }];
  });
  /* Sama ensimmäinen tehtävä kuin pelissä (KaksiTotta.tsx), väitteet päivän järjestyksessä. */
  const tarinat = TARINAT.filter((t) => tahdet[t.slug] && t.slug !== arvoitus.slug);
  const tarina = tarinat[n % Math.max(1, tarinat.length)];
  const tahti = TAHDET[(n * 7) % TAHDET.length];
  const sprintti = [tahti, ...TAHDET].filter((t) => t.slug !== arvoitus.slug).map((t) => kasvo(t.slug)).find(Boolean);
  return [
    { avain: "kuka-olen", ...promoTeksti("kuka-olen"), href: "#peli-kuka-olen", kuva: { laji: "kuka-olen", vihje: arvoitus.vihjeet[0] } },
    ...teemat.slice(0, 1),
    ...(tarina ? [{ avain: "kaksi-totta", ...promoTeksti("kaksi-totta", Math.min(TAHTIEN_TARINOITA, tarinat.length)), tagi: "Tähdet", href: "#peli-kaksi-totta", kuva: { laji: "kaksi-totta" as const, vaitteet: sekoitaSiemenella([...tarina.totta, tarina.tarua], siemenLuku(`tarina:${iso}`)) } }] : []),
    ...(sprintti ? [{ avain: "kuka-kuvassa", ...promoTeksti("kuka-kuvassa", SPRINTIN_KASVOJA), href: SPRINTTI_POLKU, kuva: { laji: "sprintti" as const, kuva: sprintti } }] : []),
    ...teemat.slice(1),
  ];
}
/** Kierroksen pituudet peleissä KaksiTotta.tsx ja KukaKuvassa.tsx. */
const TAHTIEN_TARINOITA = 5, SPRINTIN_KASVOJA = 10;
