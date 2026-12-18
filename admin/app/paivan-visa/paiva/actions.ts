"use server";

// PÄIVÄN VISA 2.0 — adminin tallennukset (toteutusbrief 9.12.2026, vaihe 1).
// Kanta tarkistaa merkkirajat ja julkaisukelpoisuuden triggereillä (20261218_paivan_visa_2.sql); kantavirhe näytetään
// sellaisenaan, koska viestit ovat jo suomeksi ("Päivän visa 2026-12-09 kysymys 6: juonto on 82 merkkiä (enintään 80)").

import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@juntti/db";
import { supabaseFromCookies } from "@/lib/supabase-server";
import { kohdistuksenVirheet, type Kohdistus } from "@juntti/kahvitauko";
import { OLETUSPAIKAT, type Jatko, type Kansi, type KysymyksenTila, type Paikka, type Peli } from "@/lib/paivan-visa-2-yhteiset";

type Tulos = { ok: true } | { ok: false; error: string };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = () => getSupabaseAdmin() as any;

const t = (s: string | null | undefined) => {
  const x = (s ?? "").replace(/\s+/g, " ").trim();
  return x ? x : null;
};

function virhe(e: { message?: string } | null): Tulos {
  const m = (e?.message ?? "Tallennus epäonnistui.").replace(/^Päivän visa \d{4}-\d{2}-\d{2} /, "");
  return { ok: false, error: m.charAt(0).toUpperCase() + m.slice(1) };
}

async function kayttaja(): Promise<string | null> {
  const sb = await supabaseFromCookies();
  const { data } = await sb.auth.getUser();
  return data.user?.email ?? null;
}

function paivita(pvm: string) {
  revalidatePath(`/paivan-visa/paiva/${pvm}`);
  revalidatePath("/paivan-visa/kuukausi");
}

export type KysymysLomake = {
  paikka: Paikka;
  aihe: string | null;
  juonto: string | null;
  kysymys: string | null;
  vaihtoehdot: string[];
  oikea: number | null;
  selitys: string | null;
  lahde_nimi: string | null;
  lahde_url: string | null;
  kuva: string | null;
  kuva_alt: string | null;
  kuva_oikeus: string | null;
  jatko: Jatko | null;
  peli: Peli | null;
};

export async function tallennaKysymys(pvm: string, nro: number, k: KysymysLomake): Promise<Tulos> {
  if (!ISO.test(pvm) || nro < 1 || nro > 7) return { ok: false, error: "Päivä tai paikka puuttuu." };
  const pelimuoto = k.paikka === "pelimuoto";
  const vaihtoehdot = pelimuoto ? null : k.vaihtoehdot.map((v) => t(v) ?? "");
  const jatkoTeksti = t(k.jatko?.teksti);
  const rivi = {
    paikka: k.paikka,
    aihe: t(k.aihe),
    juonto: t(k.juonto),
    kysymys: t(k.kysymys),
    vaihtoehdot: vaihtoehdot && vaihtoehdot.some(Boolean) ? vaihtoehdot : null,
    oikea: pelimuoto ? null : k.oikea,
    selitys: t(k.selitys),
    lahde_nimi: t(k.lahde_nimi),
    lahde_url: t(k.lahde_url),
    kuva: t(k.kuva),
    kuva_alt: t(k.kuva_alt),
    kuva_oikeus: t(k.kuva_oikeus),
    jatko: jatkoTeksti ? { teksti: jatkoTeksti, quiz_id: k.jatko?.quiz_id || null, url: t(k.jatko?.url) } : null,
    peli: pelimuoto ? k.peli : null,
    tekija: await kayttaja(),
  };
  // Muokkaus palauttaa tarkistetun luonnokseksi: tarkistus koskee tarkistettua sisältöä.
  const { data: paiva } = await db().from("paivan_visa_paivat").select("tila").eq("pvm", pvm).maybeSingle();
  if (paiva?.tila === "julkaistu") return { ok: false, error: "Päivä on hyväksytty. Peru hyväksyntä ennen muokkausta." };
  const { error } = await db().from("paivan_visa_kysymykset").update({ ...rivi, tila: "luonnos" }).eq("pvm", pvm).eq("nro", nro);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

export async function asetaTila(pvm: string, nro: number, tila: KysymyksenTila): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { error } = await db().from("paivan_visa_kysymykset").update({ tila }).eq("pvm", pvm).eq("nro", nro);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

/** Vaihda: kopioi visan kysymys paikalle (question_id säilyy, jotta piilotus jatkovisasta toimii). */
export async function vaihdaKysymys(pvm: string, nro: number, questionId: string): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { data: q } = await db().from("questions").select("id, quiz_id, question_text, explanation, answers").eq("id", questionId).maybeSingle();
  if (!q) return { ok: false, error: "Kysymystä ei löytynyt." };
  const vastaukset = (q.answers ?? []) as Array<{ text: string; is_correct: boolean }>;
  if (vastaukset.length !== 4) return { ok: false, error: "Kysymyksellä pitää olla neljä vaihtoehtoa." };
  const { data: nyk } = await db().from("paivan_visa_kysymykset").select("paikka, jatko").eq("pvm", pvm).eq("nro", nro).maybeSingle();
  if (nyk?.paikka === "pelimuoto") return { ok: false, error: "Pelimuotopaikalle ei voi vaihtaa visan kysymystä." };
  const { data: visa } = await db().from("quizzes").select("id, title").eq("id", q.quiz_id).maybeSingle();
  const { error } = await db().from("paivan_visa_kysymykset").update({
    quiz_id: q.quiz_id,
    question_id: q.id,
    kysymys: q.question_text,
    vaihtoehdot: vastaukset.map((v) => v.text),
    oikea: vastaukset.findIndex((v) => v.is_correct),
    selitys: q.explanation,
    lahde_tyyppi: nyk?.paikka === "paivan_visa" ? "kalenteri" : "kasin",
    jatko: nyk?.jatko?.quiz_id === q.quiz_id || !visa ? nyk?.jatko ?? null
      : { teksti: `Pelaa ${visa.title}`.slice(0, 40), quiz_id: q.quiz_id },
    tila: "luonnos",
    tekija: await kayttaja(),
  }).eq("pvm", pvm).eq("nro", nro);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

export type Ehdokas = { id: string; teksti: string; oikea: string; pct: number | null; vastauksia: number; visa: string };

/** Ehdokkaat Vaihda-toiminnolle: annetun visan kysymykset, helpoimmat ensin (oikein-%). */
export async function haeEhdokkaat(quizId: string): Promise<Ehdokas[]> {
  const { data: kys } = await db().from("questions").select("id, question_text, answers, sort_order, quizzes(title)").eq("quiz_id", quizId).order("sort_order");
  const idt = (kys ?? []).map((q: { id: string }) => q.id);
  const { data: tilasto } = idt.length
    ? await db().from("kysymys_oikein").select("question_id, vastauksia, oikein_pct").in("question_id", idt)
    : { data: [] };
  const map = new Map<string, { vastauksia: number; oikein_pct: number }>((tilasto ?? []).map((r: { question_id: string; vastauksia: number; oikein_pct: number }) => [r.question_id, r]));
  return (kys ?? []).map((q: { id: string; question_text: string; answers: Array<{ text: string; is_correct: boolean }>; quizzes: { title: string } | null }) => ({
    id: q.id,
    teksti: q.question_text,
    oikea: q.answers?.find((a) => a.is_correct)?.text ?? "",
    pct: map.get(q.id)?.oikein_pct ?? null,
    vastauksia: map.get(q.id)?.vastauksia ?? 0,
    visa: q.quizzes?.title ?? "",
  })).sort((a: Ehdokas, b: Ehdokas) => (b.pct ?? -1) - (a.pct ?? -1));
}

export async function tallennaKansi(pvm: string, kansiJson: string, loppi: string, juhla: string): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  let kansi: Kansi;
  try {
    kansi = JSON.parse(kansiJson);
  } catch {
    return { ok: false, error: "Kannen tiedoissa on muotovirhe (JSON)." };
  }
  const rivit = loppi.split("\n").map((r) => r.trim()).filter(Boolean);
  const { error } = await db().from("paivan_visa_paivat").update({ kansi, loppi: rivit, juhla: t(juhla) }).eq("pvm", pvm);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

/** Kahvitauko: kannen nostojen kohdistus (kansi.kohdistus, versio 1). null poistaa kohdistuksen (tavallinen aloitusnappi).
 *  Sama tarkistus paketissa (kohdistuksenVirheet) ja kannassa (kt_kohdistuksen_virheet). */
export async function tallennaKohdistus(pvm: string, kohdistus: Kohdistus | null): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { data: p } = await db().from("paivan_visa_paivat").select("tila, kansi").eq("pvm", pvm).maybeSingle();
  if (!p?.kansi) return { ok: false, error: "Päivällä ei ole kantta." };
  if (p.tila === "julkaistu") return { ok: false, error: "Päivä on hyväksytty. Peru hyväksyntä ennen muokkausta." };
  const { kohdistus: _vanha, ...muu } = p.kansi as Kansi;
  const kansi: Kansi = kohdistus ? { ...muu, kohdistus } : muu;
  const v = kohdistuksenVirheet(kansi);
  if (v.length) return { ok: false, error: v.join("; ") };
  const { error } = await db().from("paivan_visa_paivat").update({ kansi }).eq("pvm", pvm);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

export async function hyvaksyPaiva(pvm: string): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { error } = await db().from("paivan_visa_paivat").update({ tila: "julkaistu", hyvaksyja: await kayttaja() }).eq("pvm", pvm);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

export async function peruHyvaksynta(pvm: string): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { error } = await db().from("paivan_visa_paivat").update({ tila: "luonnos", hyvaksyja: null }).eq("pvm", pvm);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

/** Uusi päivä: luonnos + seitsemän tyhjää paikkaa oletusjärjestyksessä. */
export async function luoPaiva(pvm: string): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { error } = await db().from("paivan_visa_paivat").insert({ pvm, tila: "luonnos" });
  if (error) return virhe(error);
  const { error: e2 } = await db().from("paivan_visa_kysymykset").insert(
    OLETUSPAIKAT.map((paikka, i) => ({ pvm, nro: i + 1, paikka, tila: "tyhja", lahde_tyyppi: "kasin" })),
  );
  if (e2) return virhe(e2);
  paivita(pvm);
  return { ok: true };
}
