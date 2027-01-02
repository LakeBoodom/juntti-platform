// EHDOTUSMALLI — pelin jälkeen näytettävät ehdokkaat koottuna. Pelin tulos (Heikki 1.1.2027, haeNostot): Kokeile visaa, kokoelmabanneri,
// Kokeile heti ja Päivän visa. Sääniekka (haeEhdokkaat): kierroksen 2 visarivi, kuvavisat ja pelikaistat. Käyttäjät: jatko/PelinJalkeen,
// saaniekka/SaaEhdotukset ja tarkistusnäkymä /kirjasto/pelien-ehdotukset. Lasketaan kerran tunnissa peliä kohti (Heikki 30.12.2026):
// tulosnäkymän lataus ei tee omia kantakyselyjä.
import { unstable_cache } from "next/cache";
import { pelinPerhe, type PerheAvain } from "@/lib/peliperheet";
import { omanAiheenPelit } from "@/lib/promo/kokeile";
import { kokoelmanVari } from "@/lib/promo/kokoelmavarit";
import { pelinBanneri, type Kokoelmabanneri } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { paaKysymys } from "@/lib/seuraavaksi/pilotit";
import type { Ehdokas } from "@/lib/seuraavaksi/tyypit";
import { getSupabaseListat } from "@/lib/supabase";
import { haePaivanVisaHeti } from "@/lib/visa2/data";
import { kokeiltavatPelit } from "@/lib/visa3/paiva";
import { lataaVisat, visojenKortit, type Visarivi } from "@/lib/visa3/samasta";
import type { Visakortti3 } from "@/lib/visa3/tyypit";
import { visaHref } from "@/lib/visaHref";
import { aiheenVisat, yleislista, type AiheenVisa } from "./aiheenVisat";
import type { Ehdokkaat, KuvavisaEhdokas, VisaEhdokas } from "./jatkoValinta";
import { pelinAihe } from "./pelienJatko";
import { haeKaistat, muoto, SAANIEKKA, type KaistaEhdokas } from "./pelikaistat";

export type Korttitiedot = Pick<Visakortti3, "id" | "nimi" | "href" | "kuva" | "kuvaPos">;
/** Päivän visan leveä kortti (jatko/LeveaVisa.tsx): sama sisältö kuin etusivun Päivän visa -kortissa. Suosittu visa samassa kortissa
 *  ilman päivää: otsikkona visan nimi, tekstinä teaser. */
export type Levea = Korttitiedot & { otsikko: string; teksti: string | null; /** "La 2.1." ja viikonpäivän väri, vain Päivän visalla. */ paiva?: { teksti: string; vari: string } };
export type PelinEhdokkaat = { otsikko: string } & Ehdokkaat<Korttitiedot & VisaEhdokas, KaistaEhdokas, KuvavisaEhdokas & Korttitiedot, Levea>;
/** Kokeile visaa -ehdokas. `paikkakunnat`: Kelikamera nostaa kameran kunnan visan ensin. */
export type KokeiltavaVisa = Ehdokas & { paikkakunnat?: string[] };
export type PelinNostot = {
  otsikko: string;
  /** Kokeile visaa: järjestys suosittelumallin, kysymys valmiina. Ei oikeaa vastausta. */
  kokeile: KokeiltavaVisa[];
  banneri: Kokoelmabanneri | null;
  /** Kokeile heti: saman aiheen pelit, päivän pelit ja täyte (Aikamatka, etusivun kierto). */
  aihepelit: KaistaEhdokas[];
  paivanPelit: KaistaEhdokas[];
  taytto: Pelipromo[];
  paivanVisa: Levea | null;
  /** Päivän visan tilalle, kun se on pelattu. */
  suositut: Levea[];
};

/** Kuvavisat järjestyksessä, Suomen eläimet ensin. Neljä ensimmäistä pelaamatonta näytetään. Kuvat samat kuin Kuvavisat-sivulla. */
const KUVAVISAT = [
  ["elaimet", "Suomen eläimet", "elaimet-2"], ["linnut", "Suomen linnut", "linnut"], ["kasvit", "Suomen kasvit ja puut", "kasvit-2"], ["rakennukset", "Rakennukset", "rakennukset-2"],
  ["maalaukset", "Maalaukset", "maalaukset"], ["henkilot", "Henkilöt", "henkilot"],
] as const;
/** Päivän visan tilalle näin monta varalla. */
const VARALLA = 12;
/** Kokeile visaa: aiheen visoja ja niiden jälkeen yleisiä visoja paljon pelanneelle. Selain näyttää ensimmäisen pelaamattoman. */
const KOKEILTAVIA = 10, YLEISIA = 5;
/** Vaihda, kun ehdokkaiden muoto tai säännöt muuttuvat. */
const VERSIO = "ehdotusmalli-4-v1", TUNTI_S = 3600, PAIVAN_VISA_S = 600;

/** Kortin tiedot kerralla kaikille, valinnan tiedot (kohde, teema, ryhmä) ennallaan. */
async function korteiksi(l: AiheenVisa[]): Promise<(Korttitiedot & VisaEhdokas)[]> {
  const kortit = new Map((await visojenKortit(l.map((v) => v.rivi))).map((k) => [k.id, k]));
  return l.flatMap(({ rivi, ...v }) => {
    const k = kortit.get(rivi.id);
    return k ? [{ ...v, nimi: k.nimi, href: k.href, kuva: k.kuva, kuvaPos: k.kuvaPos }] : [];
  });
}
const korttitiedot = ({ id, nimi, href, kuva, kuvaPos }: Korttitiedot): Korttitiedot => ({ id, nimi, href, kuva, kuvaPos });

/** Teaser, joka mahtuu kahdelle riville: koko teksti tai sen ensimmäinen virke. Pidempää ei katkaista eikä korvata. */
const TEASERIN_MERKIT = 110;
function lyhytTeaser(t: string | null | undefined): string | null {
  const koko = t?.replace(/\s+/g, " ").trim();
  if (!koko) return null;
  const virke = koko.match(/^.+?[.?!](?=\s+[A-ZÅÄÖ])/)?.[0] ?? koko;
  return [koko, virke].find((x) => x.length <= TEASERIN_MERKIT) ?? null;
}
async function haeTeaserit(idt: string[]): Promise<Map<string, string | null>> {
  const { data } = (await getSupabaseListat()?.from("quizzes").select("id, teaser").in("id", idt)) ?? { data: null };
  return new Map(((data ?? []) as unknown as { id: string; teaser: string | null }[]).map((r) => [r.id, lyhytTeaser(r.teaser)]));
}
async function leveiksi(l: Korttitiedot[]): Promise<Levea[]> {
  const teaserit = l.length ? await haeTeaserit(l.map((v) => v.id)) : new Map<string, string | null>();
  return l.map((v) => ({ ...korttitiedot(v), otsikko: v.nimi, teksti: teaserit.get(v.id) ?? null }));
}

/** Tyhjää ei jätetä välimuistiin tunniksi. */
async function visalista(): Promise<Visarivi[]> {
  const rivit = await lataaVisat();
  if (!rivit.length) throw new Error("Visalista on tyhjä");
  return rivit;
}

async function laske(peli: string, iso: string): Promise<Omit<PelinEhdokkaat, "paivanVisa">> {
  const aihe = pelinAihe(peli);
  const [rivit, kaistat] = await Promise.all([visalista(), haeKaistat(peli, iso)]);
  const [visat, suositut] = await Promise.all([korteiksi(aiheenVisat(rivit, aihe, iso)), korteiksi(yleislista(rivit, VARALLA))]);
  return {
    otsikko: aihe.otsikko, visat, suositut: await leveiksi(suositut), ...kaistat,
    kuvavisat: KUVAVISAT.map(([s, nimi, kuva]) => ({
      id: `kuvavisa-${s}`, pelattu: `kuvavisa:${s}`, nimi, href: `/kuvavisa/${s}${s === "elaimet" ? "?alue=suomi" : ""}`, kuva: `/20/kuvavisat/k/${kuva}.webp`,
    })),
  };
}

/** Visat, joiden jokin kysymys sopii kysymyskorttiin: samat ehdot kuin tietovisan tuloksen seuraavalla visalla (paaKysymys). */
async function kysymyksineen(l: (Korttitiedot & { porras: string; rivi: Visarivi })[], iso: string): Promise<KokeiltavaVisa[]> {
  const sb = getSupabaseListat(), idt = l.map((v) => v.id);
  if (!sb || !idt.length) return [];
  const [{ data: qs, error }, teaserit] = await Promise.all([
    sb.from("questions").select("id, quiz_id, sort_order, question_text, answers, audio").in("quiz_id", idt).order("sort_order", { ascending: true }).limit(2000),
    haeTeaserit(idt),
  ]);
  if (error) throw error;
  const visoittain = new Map<string, Parameters<typeof paaKysymys>[0]>();
  for (const q of (qs ?? []) as unknown as (Parameters<typeof paaKysymys>[0][number] & { quiz_id: string })[]) visoittain.set(q.quiz_id, [...(visoittain.get(q.quiz_id) ?? []), q]);
  return l.flatMap(({ rivi, porras, ...v }) => {
    const kysymykset = visoittain.get(v.id) ?? [], kysymys = paaKysymys(kysymykset);
    if (!kysymys) return [];
    return [{
      ...v, tyyppi: "visa" as const, merkki: "", kuvaton: "", porras, kysymys, pituus: kysymykset.length, teaser: teaserit.get(v.id) ?? null, vari: kokoelmanVari(rivi, iso), visaPolku: visaHref(rivi),
      ...(rivi.paikkakunnat?.length && { paikkakunnat: rivi.paikkakunnat }),
    }];
  });
}

/** Hubi, johon peli kuuluu (lib/peliperheet.ts). */
const PERHEEN_TUNNUS: Record<string, string> = { mega: "megavisa", kuvavisa: "kuvavisat", aanivisa: "aanivisa-linnut" };
const pelinHubi = (peli: string): PerheAvain => { const m = muoto(peli); return pelinPerhe(PERHEEN_TUNNUS[m] ?? m)?.avain ?? "tietopelit"; };

async function laskeNostot(peli: string, iso: string): Promise<Omit<PelinNostot, "paivanVisa">> {
  const aihe = pelinAihe(peli), rivit = await visalista();
  const aiheen = aiheenVisat(rivit, aihe, iso), yleiset = yleislista(rivit, VARALLA), aiheenIdt = new Set(aiheen.map((v) => v.id));
  const porras = (v: AiheenVisa) => `peli.${v.karki ? "karki" : v.teema ? "teema" : v.kohde ? "kohde" : "yleinen"}`;
  const nimi = (v: Visarivi) => `${v.display_title ?? ""} ${v.title}`;
  const kokoelmat = [aihe.kokoelma].flat().filter((k): k is string => !!k);
  const [kortit, suositut, banneri, kaistat, taytto] = await Promise.all([
    korteiksi(aiheen), korteiksi(yleiset),
    /* Muiden seurojen omat visat eivät ole bannerissakaan; suosittelumallin oma rivi (paikallisottelu) saa olla. */
    pelinBanneri({ kokoelmat, hubi: pelinHubi(peli), jarjestys: aiheen.map((v) => v.id), pois: new Set(aihe.pois ? rivit.filter((v) => aihe.pois!.test(nimi(v)) && !aiheenIdt.has(v.id)).map((v) => v.id) : []) }, iso).catch(() => null),
    haeKaistat(peli, iso), kokeiltavatPelit(iso).catch(() => []),
  ]);
  const omat = kokoelmat.length ? await omanAiheenPelit(banneri?.kokoelma ?? kokoelmat[0], iso).catch(() => []) : [];
  const kortilla = new Map([...suositut, ...kortit].map((k) => [k.id, k]));
  const ehdolla = (l: AiheenVisa[]) => l.flatMap((v) => { const k = kortilla.get(v.id); return k ? [{ ...korttitiedot(k), porras: porras(v), rivi: v.rivi }] : []; });
  const kysyttavat = await kysymyksineen([...ehdolla(aiheen), ...ehdolla(yleiset.filter((v) => !aiheenIdt.has(v.id)))], iso);
  return {
    otsikko: aihe.otsikko, banneri, ...kaistat, suositut: await leveiksi(suositut),
    kokeile: [...kysyttavat.filter((v) => aiheenIdt.has(v.id)).slice(0, KOKEILTAVIA), ...kysyttavat.filter((v) => !aiheenIdt.has(v.id)).slice(0, YLEISIA)],
    /* Kumpi? ja Yhdistä aiheen omasta kokoelmasta ennen päivän aihetta (Heikki 1.1.2027). Juuri pelattu muoto ei ole mukana. */
    taytto: taytto.map((p) => omat.find((o) => o.avain === p.avain) ?? p).filter((p) => p.avain !== muoto(peli)),
  };
}

/** Sama kaikille peleille. Lyhyempi aika, koska Päivän visa voi vaihtua kesken päivän (uutisreagointi). */
async function paivanVisa(iso: string): Promise<Levea | null> {
  const v = await unstable_cache(async () => { const p = await haePaivanVisaHeti(); if (!p) throw new Error("Ei päivän visaa"); return p; }, [VERSIO, "paivan-visa", iso], { revalidate: PAIVAN_VISA_S })().catch(() => null);
  return v && { id: v.quizId, nimi: v.nimi, href: v.href, kuva: v.kuva ?? null, kuvaPos: v.kuvaPos, otsikko: v.koukku ?? v.nimi, teksti: v.koukkuTeksti, paiva: { teksti: `${v.viikonpaiva} ${v.pvm}`, vari: v.tunnusvari } };
}

/** Vain Sääniekka (kierros 2). */
export async function haeEhdokkaat(iso: string): Promise<PelinEhdokkaat> {
  const [e, paivan] = await Promise.all([unstable_cache(() => laske(SAANIEKKA, iso), [VERSIO, SAANIEKKA, iso], { revalidate: TUNTI_S })().catch(() => null), paivanVisa(iso)]);
  return { ...(e ?? { otsikko: pelinAihe(SAANIEKKA).otsikko, visat: [], suositut: [], kuvavisat: [], aihepelit: [], paivanPelit: [] }), paivanVisa: paivan };
}

export async function haeNostot(peli: string, iso: string): Promise<PelinNostot> {
  const [e, paivan] = await Promise.all([unstable_cache(() => laskeNostot(peli, iso), [VERSIO, "nostot", peli, iso], { revalidate: TUNTI_S })().catch(() => null), paivanVisa(iso)]);
  return { ...(e ?? { otsikko: pelinAihe(peli).otsikko, kokeile: [], banneri: null, suositut: [], aihepelit: [], paivanPelit: [], taytto: [] }), paivanVisa: paivan };
}
