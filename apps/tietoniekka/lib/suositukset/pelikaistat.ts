// EHDOTUSMALLI, kierros 2 (Heikki 30.12.2026) — pelit pelin jälkeen: Kokeile heti -rivi, Sääniekassa kaksi leveää kaistaa.
// aihepelit = saman aiheen toinen peli: lähin pari ensin, muuten aiheen pelimuodot kierrossa, joka alkaa jokaisen pelin jälkeen eri
// muodosta. paivanPelit = päivän peli: aiheeseen sopiva ensin, muuten kierto, joka siirtyy päivittäin. Pelatut ohitetaan selaimessa.
import type { JatkoPromo } from "@/components/tn20/saaniekka/SaaKaista";
import { aikamatkaNakyvissa } from "@/lib/aikamatka";
import { kahvisudokuNakyvissa, sanaetsivaNakyvissa } from "@/lib/alypelit/pelit";
import { KARTTAPASSI_PELIT, type PassiPeli } from "@/lib/karttapassi";
import { ktTeema, KT_TEEMAT } from "@/lib/kaksitotta/teemat";
import { kaudella } from "@/lib/kausi";
import { PAKAT as JARJESTAPAKAT } from "@/lib/jarjesta/pakat";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat, type Promo, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { AIHEET } from "@/lib/kumpi15/aiheet";
import { MEGA_GRID } from "@/lib/megavisat";
import { TUPLA_KOKOELMA } from "@/lib/pelimuodot";
import { kuvavisaPromo, omaPromo, sanaetsivaPromo, sudokuPromo, yhdistaPromo, type KuvavisaAvain } from "@/lib/promo/data";
import { alypeliPromo } from "@/lib/promo/alypelit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { TEEMAT } from "@/lib/tuplaTaiKuitti";
import type { Pelattu, PeliEhdokas } from "./jatkoValinta";
import { jaa, kaikkiPelit, pelinAihe } from "./pelienJatko";
import { pelinKortti, pelinNimi } from "./pelit";

export type KaistaEhdokas = PeliEhdokas & { nimi: string; promo: JatkoPromo };

/** Sääniekka säilyttää kierroksen 2 kaistat (Heikki 1.1.2027). */
export const SAANIEKKA = "kartta:saaniekka";

/** Lähin saman aiheen peli. Näitä käytetään aina ennen kiertoa. */
const LAHIN: Record<string, string[]> = {
  "kuvavisa:linnut": ["aanivisa:suomen-linnut"],
  "aanivisa:suomen-linnut": ["kuvavisa:linnut"],
  "kartta:mika-maa": ["kartta:rajanaapurit", "kuvavisa:liput"],
  "kuvavisa:liput": ["kartta:mika-maa", "kartta:rajanaapurit"],
  "kartta:rajanaapurit": ["kartta:mika-maa", "kuvavisa:liput"],
  "kartta:osavaltiot": ["kartta:mika-maa", "kartta:rajanaapurit"],
  "jarjesta:eduskuntaryhmat": ["kartta:vaalipiiriketju"],
  "kartta:vaalipiiriketju": ["jarjesta:eduskuntaryhmat"],
  "kartta:saaniekka": ["kartta:kelikamera"],
  "kartta:kelikamera": ["kartta:saaniekka", "kartta:kartanlukija"],
  "kartta:kartanlukija": ["kartta:kelikamera", "kartta:kuntaliitos"],
  "kartta:kuntaliitos": ["kartta:junankuljettaja", "kuvavisa:vaakunat"],
  "kartta:junankuljettaja": ["kartta:kuntaliitos", "kuvavisa:vaakunat"],
  "kuvavisa:vaakunat": ["kartta:kuntaliitos", "kartta:junankuljettaja"],
  "kartta:mika-maa-euroviisut": ["jarjesta:euroviisut-voittajat", "kaksi-totta:euroviisut"],
};
/** Karttapelit, joilla on promo (osavaltioilla ei ole). */
const KARTAT = ["mika-maa", "mika-maa-euroviisut", "rajanaapurit", "kuntaliitos", "junankuljettaja", "vaalipiiriketju", "kelikamera", "kartanlukija"];
const KUVAVISAT = ["linnut", "elaimet", "kasvit", "maalaukset", "rakennukset", "liput", "vaakunat"];
/** Peli ilman aihetta: yleisimmät pelit eri muodoista. */
const YLEISPELIT = ["yhdista:yleisvisa", "kuvavisa:elaimet", "kartta:mika-maa", "mega:kaikki-suomesta-mega", "jarjesta:presidentit", "kuvavisa:liput"];

/** Päivän pelit. Päivän Kumpi? on Yleisvisan päivän sarja. */
const PAIVAN_PELIT = ["muu:paivan-kumpi", "muu:aikamatka", "kartta:saaniekka", "kartta:kelikamera", "kartta:kartanlukija", "muu:kerrostalokyttaaja", "muu:sanaetsiva", "muu:kahvisudoku"];
const SOPIVIN: Record<string, string> = { kaupungit: "kartta:kelikamera", luonto: "kartta:saaniekka", historia: "muu:aikamatka", nostalgia: "muu:aikamatka" };

/** Varalla: ensimmäinen pelaamaton näytetään. */
const EHDOKKAITA = 3;
const kierra = <T,>(l: T[], n: number) => (l.length ? [...l.slice(n % l.length), ...l.slice(0, n % l.length)] : l);

/** Kokoelman pelit, joilla on hyväksytty promo ja jotka ovat nyt pelattavissa. */
function kokoelmanPelit(kokoelma: string, iso: string): string[] {
  const kotona = (peli: string) => [pelinAihe(peli).kokoelma].flat().includes(kokoelma);
  /* Kokoelman oma megavisa ennen usean kokoelman yhteistä. */
  const megat = MEGA_GRID.map((m) => `mega:${m.slug}`), omat = megat.filter((m) => pelinAihe(m).kokoelma === kokoelma);
  return [
    ...AIHEET.filter((a) => a.osat.some((o) => kaudella(o.kausi, iso))).map((a) => `kumpi:${a.slug}`),
    ...AIHEET.map((a) => `yhdista:${a.slug}`),
    ...JARJESTAPAKAT.filter((p) => p.julkaistu && kaudella(p.kausi, iso)).map((p) => `jarjesta:${p.slug}`),
    ...Object.keys(TUPLA_KOKOELMA).map((t) => `tupla:${t}`),
    ...(omat.length ? omat : megat),
    ...KUVAVISAT.map((k) => `kuvavisa:${k}`),
    "aanivisa:suomen-linnut",
    ...KT_TEEMAT.filter((t) => t.julkaistu && kaudella(t.kausi, iso)).map((t) => `kaksi-totta:${t.slug}`),
    ...KARTAT.map((k) => `kartta:${k}`),
  ].filter(kotona);
}

/** Pelimuoto: samaa muotoa ei ole kahdella kaistalla. Jokainen karttapeli on omansa. */
const OMA_MUOTO: Record<string, string> = { "mika-maa-euroviisut": "mika-maa", "paivan-kumpi": "kumpi", putki: "kumpi", "jarjesta-oma": "jarjesta" };
export const muoto = (peli: string) => { const [laji, slug] = jaa(peli); return OMA_MUOTO[slug] ?? (laji === "kartta" || laji === "muu" ? slug : laji); };

/** Järjestys: lähimmät, sitten pelimuodot kierrossa. Juuri pelattu muoto ei ole mukana, ja Tupla tai kuitti on vain, kun aiheessa ei
 *  ole muuta peliä (Heikki 1.1.2027). */
function aihepelit(peli: string, iso: string): string[] {
  const { kokoelma } = pelinAihe(peli), oma = muoto(peli);
  const kaikki = (kokoelma ? [...new Set([kokoelma].flat().flatMap((k) => kokoelmanPelit(k, iso)))] : YLEISPELIT).filter((p) => muoto(p) !== oma);
  const muut = kaikki.filter((p) => !p.startsWith("tupla:")), pelit = peli === SAANIEKKA || !muut.length ? kaikki : muut;
  const samat = kaikkiPelit().filter((p) => JSON.stringify(pelinAihe(p).kokoelma) === JSON.stringify(kokoelma));
  const n = Math.max(0, samat.indexOf(peli));
  const ryhmat = [...new Set(pelit.map(muoto))].map((m) => kierra(pelit.filter((p) => muoto(p) === m), n));
  /* Kokoelman paikka mukana, jotta esim. Kumpi?-pelien jälkeen ei ole kaikissa kokoelmissa samaa pelimuotoa. */
  const kierto = kierra(ryhmat, n + Math.max(0, AIHEET.findIndex((a) => a.kokoelma === [kokoelma].flat()[0]))).map(([p]) => p);
  const [laji] = jaa(peli);
  /* Joka toisen Järjestä-pakan jälkeen ensin aiheen Kuvavisa tai Kaksi totta, Kaksi totta -pelin jälkeen Järjestä ja Kuvavisa. */
  const ensin = (ehto: RegExp) => kierra(pelit.filter((p) => ehto.test(p)), n).slice(0, 1);
  const lahella = laji === "jarjesta" ? (n % 2 ? ensin(/^(kuvavisa|kaksi-totta):/) : []) : laji === "kaksi-totta" ? [...ensin(/^jarjesta:/), ...ensin(/^kuvavisa:/)] : [];
  return [...new Set([...(LAHIN[peli] ?? []), ...lahella, ...kierto])].slice(0, EHDOKKAITA);
}

/** Kierto alkaa pelin paikasta listassa, joten sama peli ei ole kaikkialla samana päivänä. */
function paivanPelit(peli: string, iso: string): string[] {
  const { kokoelma } = pelinAihe(peli);
  /* Kun aiheella on oma Kumpi?, yleistä päivän Kumpi?-peliä ei tarjota sen sijaan (Heikki 1.1.2027). */
  const omaKumpi = peli !== SAANIEKKA && [kokoelma].flat().some((k) => k && kokoelmanPelit(k, iso).some((p) => p.startsWith("kumpi:")));
  const kierto = kierra(PAIVAN_PELIT.filter((p) => muoto(p) !== muoto(peli) && !(omaKumpi && p === "muu:paivan-kumpi")), Math.max(0, kaikkiPelit().indexOf(peli)) + paivaIndeksi(iso));
  const sopivin = [kokoelma].flat().flatMap((k) => (k && SOPIVIN[k]) || []).slice(0, 1);
  return [...new Set([...sopivin.filter((p) => muoto(p) !== muoto(peli)), ...kierto])];
}

/* ─── Pelin promo ja pelattu-tieto ───────────────────────────────────── */

/** Sivuston oma promo samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
const banneri = (avain: PromoAvain, tuplaPromo?: string) => sopivat({ promot: [avain], tuplaPromo, pelit: { otsikko: "" } })[0];

function pelattu(peli: string): Pelattu | undefined {
  const [laji, slug] = jaa(peli);
  switch (peli) {
    case "muu:paivan-kumpi": return { peli: "kumpi:yleisvisa" };
    case "muu:aikamatka": return { peli: "aikamatka:" };
    case "muu:kerrostalokyttaaja": return { aly: "kerrostalokyttaaja" };
    case "muu:sanaetsiva": return { aly: "sanaetsiva" };
    case "muu:kahvisudoku": return { aly: "kahvisudoku" };
    case "aanivisa:suomen-linnut": return { peli: "aanivisa:suomen_linnut" };
  }
  if (laji === "kartta") return (KARTTAPASSI_PELIT as readonly string[]).includes(slug) ? { kartta: slug as PassiPeli } : undefined;
  return { peli: `${laji === "kaksi-totta" ? "kaksi_totta" : laji}:${slug}` };
}

/** `levea` = Sääniekan kaistat: Kerrostalokyttääjällä, Sääniekalla ja Tuplalla on niissä oma leveä banneri. */
async function haePromo(peli: string, iso: string, levea: boolean): Promise<(JatkoPromo & { pelattu?: Pelattu }) | null> {
  const [laji, slug] = jaa(peli);
  const pelipromo = (promo: Pelipromo | null) => promo && { promo };
  const oma = async (b: Promo | undefined) => (b ? pelipromo(await omaPromo(b, { saaniekka: null, kelikamera: null }, iso)) : null);
  switch (peli) {
    case "muu:paivan-kumpi": return pelipromo((await pelinKortti("kumpi:yleisvisa", new Map()))?.promo ?? null);
    case "muu:aikamatka": return aikamatkaNakyvissa() ? oma(banneri("aikamatka")) : null;
    case "muu:kerrostalokyttaaja": { if (!levea) return pelipromo(await alypeliPromo("kerrostalokyttaaja", iso, "tulos")); const b = banneri("kerrostalokyttaaja"); return b ? { banneri: b } : null; }
    case "muu:kahvisudoku": return kahvisudokuNakyvissa(iso) ? pelipromo(sudokuPromo("tulos")) : null;
    case "muu:sanaetsiva": return sanaetsivaNakyvissa(iso) ? pelipromo(sanaetsivaPromo("tulos")) : null;
    case "kartta:saaniekka": { if (!levea) break; const b = banneri("saaniekka"), saaniekka = await saaniekkaNosto(); return b && saaniekka ? { banneri: b, saaniekka } : null; }
    case "aanivisa:suomen-linnut": return pelipromo(kuvavisaPromo("aanivisa-linnut"));
    case "kuvavisa:liput": case "kuvavisa:vaakunat": return pelipromo(kuvavisaPromo(`kuvavisa-${slug}` as KuvavisaAvain));
  }
  if (laji === "tupla") { const b = TEEMAT.some((t) => t.slug === slug) ? banneri("tupla", slug) : undefined; return b && levea ? { banneri: b } : oma(b); }
  if (laji === "yhdista") return pelipromo(await yhdistaPromo(slug, iso));
  if (laji === "mega") { const m = await haeMegavisa(slug, iso); if (!m) return null; const k = await pelinKortti(peli, new Map()); return k && { promo: k.promo, pelattu: { visa: m.id } }; }
  if (laji === "kaksi-totta" && !ktTeema(slug)?.julkaistu) return null;
  return pelipromo((await pelinKortti(peli, new Map()))?.promo ?? null);
}

async function hae(pelit: string[], iso: string, levea: boolean): Promise<KaistaEhdokas[]> {
  const kaikki = await Promise.all(pelit.map(async (peli) => {
    const h = await haePromo(peli, iso, levea).catch(() => null);
    if (!h) return null;
    const { pelattu: oma = pelattu(peli), ...promo } = h;
    return { avain: peli.replace(/^(muu|kartta):/, "").replace(":", "-"), laji: muoto(peli), nimi: pelinNimi(peli), pelattu: oma, promo: promo as JatkoPromo };
  }));
  return kaikki.flatMap((k) => k ?? []);
}

export async function haeKaistat(peli: string, iso: string): Promise<{ aihepelit: KaistaEhdokas[]; paivanPelit: KaistaEhdokas[] }> {
  const levea = peli === SAANIEKKA;
  const [aihe, paivan] = await Promise.all([hae(aihepelit(peli, iso), iso, levea), hae(paivanPelit(peli, iso), iso, levea)]);
  return { aihepelit: aihe, paivanPelit: paivan };
}
