// EHDOTUSMALLI, kierros 2 (Heikki 30.12.2026) — pelikaistat. 1. kaista = saman aiheen toinen peli: lähin pari ensin, muuten aiheen
// pelimuodot kierrossa, joka alkaa jokaisen pelin jälkeen eri muodosta. 2. kaista = päivän peli: aiheeseen sopiva ensin, muuten
// kierto, joka siirtyy päivittäin. Pelatut ohitetaan selaimessa (jatkoValinta.ts).
import type { JatkoPromo } from "@/components/tn20/jatko/Jatkokaista";
import { aikamatkaNakyvissa } from "@/lib/aikamatka";
import { vapaaTehtava } from "@/lib/alypelit/paiva";
import { sanaetsivaNakyvissa } from "@/lib/alypelit/pelit";
import { KARTTAPASSI_PELIT, type PassiPeli } from "@/lib/karttapassi";
import { ktTeema, KT_TEEMAT } from "@/lib/kaksitotta/teemat";
import { kaudella } from "@/lib/kausi";
import { PAKAT as JARJESTAPAKAT } from "@/lib/jarjesta/pakat";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { AIHEET } from "@/lib/kumpi15/aiheet";
import { MEGA_GRID } from "@/lib/megavisat";
import { TUPLA_KOKOELMA } from "@/lib/pelimuodot";
import { kahvisudokuNakyvissa } from "@/lib/alypelit/pelit";
import { kuvavisaPromo, omaPromo, riviPromo, sanaetsivaPromo, sudokuPromo, yhdistaPromo, type KuvavisaAvain } from "@/lib/promo/data";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { TEEMAT } from "@/lib/tuplaTaiKuitti";
import type { Pelattu, PeliEhdokas } from "./jatkoValinta";
import { jaa, kaikkiPelit, pelinAihe } from "./pelienJatko";
import { pelinKortti, pelinNimi } from "./pelit";

export type KaistaEhdokas = PeliEhdokas & { nimi: string; promo: JatkoPromo };

/** Lähin saman aiheen peli. Näitä käytetään aina ennen kiertoa. */
const LAHIN: Record<string, string[]> = {
  "kuvavisa:linnut": ["aanivisa:suomen-linnut"],
  "aanivisa:suomen-linnut": ["kuvavisa:linnut"],
  "kartta:mika-maa": ["kartta:rajanaapurit", "kuvavisa:liput"],
  "kuvavisa:liput": ["kartta:mika-maa", "kartta:rajanaapurit"],
  "kartta:rajanaapurit": ["kartta:mika-maa", "kuvavisa:liput"],
  "kartta:osavaltiot": ["kartta:mika-maa", "kartta:rajanaapurit"],
  "jarjesta:presidentit": ["jarjesta:paaministerit"],
  "jarjesta:vaalipiirit-paikat": ["kartta:vaalipiiriketju"],
  "kartta:vaalipiiriketju": ["jarjesta:vaalipiirit-paikat"],
  "kartta:saaniekka": ["kartta:kelikamera"],
  "kartta:kelikamera": ["kartta:saaniekka"],
  "kartta:kuntaliitos": ["kartta:junankuljettaja", "kuvavisa:vaakunat"],
  "kartta:junankuljettaja": ["kartta:kuntaliitos", "kuvavisa:vaakunat"],
  "kuvavisa:vaakunat": ["kartta:kuntaliitos", "kartta:junankuljettaja"],
  "kartta:mika-maa-euroviisut": ["jarjesta:euroviisut-voittajat", "kaksi-totta:euroviisut"],
};
/** Pelimuodot, joiden jälkeen ensin saman aiheen Järjestä ja Kuvavisa. */
const JARJESTYKSEN_JALKEEN = new Set(["jarjesta", "kaksi-totta"]);
/** Karttapelit, joilla on promo (osavaltioilla ei ole). */
const KARTAT = ["mika-maa", "mika-maa-euroviisut", "rajanaapurit", "kuntaliitos", "junankuljettaja", "vaalipiiriketju", "kelikamera"];
const KUVAVISAT = ["linnut", "elaimet", "kasvit", "maalaukset", "rakennukset", "liput", "vaakunat"];
/** Peli ilman aihetta: yleisimmät pelit eri muodoista. */
const YLEISPELIT = ["yhdista:yleisvisa", "kuvavisa:elaimet", "kartta:mika-maa", "tupla:musiikki", "mega:kaikki-suomesta-mega", "jarjesta:presidentit", "kuvavisa:liput"];

/** 2. kaistan pelit. Päivän Kumpi? on Yleisvisan päivän sarja. */
const PAIVAN_PELIT = ["muu:paivan-kumpi", "muu:aikamatka", "kartta:saaniekka", "kartta:kelikamera", "muu:kerrostalokyttaaja", "muu:sanaetsiva", "muu:rakenna-rivi", "muu:kahvisudoku"];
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
const OMA_MUOTO: Record<string, string> = { "mika-maa-euroviisut": "mika-maa", "paivan-kumpi": "kumpi", putki: "kumpi", "jarjesta-oma": "jarjesta", alypelit: "rakenna-rivi" };
const muoto = (peli: string) => { const [laji, slug] = jaa(peli); return OMA_MUOTO[slug] ?? (laji === "kartta" || laji === "muu" ? slug : laji); };

/** 1. kaistan järjestys: lähimmät, Järjestä-pelin jälkeen aiheen muut pakat ja Kuvavisa, sitten pelimuodot kierrossa. */
function aihepelit(peli: string, iso: string): string[] {
  const { kokoelma } = pelinAihe(peli), oma = muoto(peli);
  const pelit = (kokoelma ? [...new Set([kokoelma].flat().flatMap((k) => kokoelmanPelit(k, iso)))] : YLEISPELIT).filter((p) => p !== peli);
  const samat = kaikkiPelit().filter((p) => JSON.stringify(pelinAihe(p).kokoelma) === JSON.stringify(kokoelma));
  const n = Math.max(0, samat.indexOf(peli));
  const ryhmat = [...new Set(pelit.map(muoto))].filter((m) => m !== oma).map((m) => kierra(pelit.filter((p) => muoto(p) === m), n));
  /* Kokoelman paikka mukana, jotta esim. Kumpi?-pelien jälkeen ei ole kaikissa kokoelmissa samaa pelimuotoa. */
  const kierto = kierra(ryhmat, n + Math.max(0, AIHEET.findIndex((a) => a.kokoelma === [kokoelma].flat()[0]))).map(([p]) => p);
  const [laji] = jaa(peli);
  const pakat = pelit.filter((p) => p.startsWith("jarjesta:")), jalkeen = JARJESTAPAKAT.findIndex((p) => `jarjesta:${p.slug}` === peli);
  const seuraavat = kierra(pakat, Math.max(0, pakat.findIndex((p) => JARJESTAPAKAT.findIndex((x) => `jarjesta:${x.slug}` === p) > jalkeen)));
  /* Joka toisen pakan jälkeen ensin aiheen Kuvavisa tai Kaksi totta, jos sellainen on. */
  const muita = kierra(pelit.filter((p) => /^(kuvavisa|kaksi-totta):/.test(p) && muoto(p) !== oma), n).slice(0, 1);
  const lahella = !JARJESTYKSEN_JALKEEN.has(laji) ? [] : n % 2 ? [...muita, ...seuraavat.slice(0, 2)] : [...seuraavat.slice(0, 1), ...muita, ...seuraavat.slice(1, 2)];
  const aiheesta = [...new Set([...(LAHIN[peli] ?? []), ...lahella, ...kierto])].slice(0, EHDOKKAITA);
  /* Vähän pelejä sisältävä aihe (Tähdet ja legendat): lopuksi yleisiä pelejä, jotta kaista ei jää tyhjäksi. */
  return aiheesta.length < EHDOKKAITA ? [...aiheesta, ...kierra(YLEISPELIT, n).filter((p) => muoto(p) !== oma && !aiheesta.includes(p)).slice(0, EHDOKKAITA - aiheesta.length)] : aiheesta;
}

/** 2. kaistan järjestys. Kierto alkaa pelin paikasta listassa, joten sama peli ei ole kaikkialla samana päivänä. */
function paivanPelit(peli: string, iso: string): string[] {
  const kierto = kierra(PAIVAN_PELIT.filter((p) => muoto(p) !== muoto(peli)), Math.max(0, kaikkiPelit().indexOf(peli)) + paivaIndeksi(iso));
  const sopivin = [pelinAihe(peli).kokoelma].flat().flatMap((k) => (k && SOPIVIN[k]) || []).slice(0, 1);
  return [...new Set([...sopivin.filter((p) => muoto(p) !== muoto(peli)), ...kierto])];
}

/* ─── Pelin promo ja pelattu-tieto ───────────────────────────────────── */

/** Sivuston oma promo samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
const banneri = (avain: PromoAvain, tuplaPromo?: string) => sopivat({ promot: [avain], tuplaPromo, pelit: { otsikko: "" } })[0];
const RIVIN_AIHE = "muistojen-suomi", RIVIN_KOKOELMA = "nostalgia";

function pelattu(peli: string): Pelattu | undefined {
  const [laji, slug] = jaa(peli);
  switch (peli) {
    case "muu:paivan-kumpi": return { peli: "kumpi:yleisvisa" };
    case "muu:aikamatka": return { peli: "aikamatka:" };
    case "muu:kerrostalokyttaaja": return { aly: "kerrostalokyttaaja" };
    case "muu:sanaetsiva": return { aly: "sanaetsiva" };
    case "muu:rakenna-rivi": return { aly: "rakenna-rivi" };
    case "muu:kahvisudoku": return { aly: "kahvisudoku" };
    case "aanivisa:suomen-linnut": return { peli: "aanivisa:suomen_linnut" };
  }
  if (laji === "kartta") return (KARTTAPASSI_PELIT as readonly string[]).includes(slug) ? { kartta: slug as PassiPeli } : undefined;
  return { peli: `${laji === "kaksi-totta" ? "kaksi_totta" : laji}:${slug}` };
}

async function haePromo(peli: string, iso: string): Promise<(JatkoPromo & { pelattu?: Pelattu }) | null> {
  const [laji, slug] = jaa(peli);
  const pelipromo = (promo: Pelipromo | null) => promo && { promo };
  switch (peli) {
    case "muu:paivan-kumpi": return pelipromo((await pelinKortti("kumpi:yleisvisa", new Map()))?.promo ?? null);
    case "muu:aikamatka": { const p = aikamatkaNakyvissa() ? banneri("aikamatka") : undefined; return p ? pelipromo(await omaPromo(p, { saaniekka: null, kelikamera: null }, iso)) : null; }
    case "muu:kerrostalokyttaaja": { const b = banneri("kerrostalokyttaaja"); return b ? { banneri: b } : null; }
    case "muu:kahvisudoku": return kahvisudokuNakyvissa(iso) ? pelipromo(sudokuPromo("tulos")) : null;
    case "muu:sanaetsiva": return sanaetsivaNakyvissa(iso) ? pelipromo(sanaetsivaPromo("tulos")) : null;
    case "muu:rakenna-rivi": { const t = await vapaaTehtava("rakenna-rivi", { aihe: RIVIN_AIHE, siemen: `${iso}:ehdotus`, iso }); return pelipromo(t && riviPromo(t, RIVIN_KOKOELMA)); }
    case "kartta:saaniekka": { const b = banneri("saaniekka"), saaniekka = await saaniekkaNosto(); return b && saaniekka ? { banneri: b, saaniekka } : null; }
    case "aanivisa:suomen-linnut": return pelipromo(kuvavisaPromo("aanivisa-linnut"));
    case "kuvavisa:liput": case "kuvavisa:vaakunat": return pelipromo(kuvavisaPromo(`kuvavisa-${slug}` as KuvavisaAvain));
  }
  if (laji === "tupla") { const b = TEEMAT.some((t) => t.slug === slug) ? banneri("tupla", slug) : undefined; return b ? { banneri: b } : null; }
  if (laji === "yhdista") return pelipromo(await yhdistaPromo(slug, iso));
  if (laji === "mega") { const m = await haeMegavisa(slug, iso); if (!m) return null; const k = await pelinKortti(peli, new Map()); return k && { promo: k.promo, pelattu: { visa: m.id } }; }
  if (laji === "kaksi-totta" && !ktTeema(slug)?.julkaistu) return null;
  return pelipromo((await pelinKortti(peli, new Map()))?.promo ?? null);
}

async function hae(pelit: string[], iso: string): Promise<KaistaEhdokas[]> {
  const kaikki = await Promise.all(pelit.map(async (peli) => {
    const h = await haePromo(peli, iso).catch(() => null);
    if (!h) return null;
    const { pelattu: oma = pelattu(peli), ...promo } = h;
    return { avain: peli.replace(/^(muu|kartta):/, "").replace(":", "-"), laji: muoto(peli), nimi: pelinNimi(peli), pelattu: oma, promo: promo as JatkoPromo };
  }));
  return kaikki.flatMap((k) => k ?? []);
}

export async function haeKaistat(peli: string, iso: string): Promise<{ aihepelit: KaistaEhdokas[]; paivanPelit: KaistaEhdokas[] }> {
  const [aihe, paivan] = await Promise.all([hae(aihepelit(peli, iso), iso), hae(paivanPelit(peli, iso), iso)]);
  return { aihepelit: aihe, paivanPelit: paivan };
}
