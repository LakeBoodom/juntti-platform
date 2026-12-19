"use server";

// KAHVITAUKO 1.1 — adminin toiminnot. Ihminen tekee nämä adminissa; automaatio ei koskaan kutsu näitä.
//  * erähyväksyntä käyttää 2.0:n hyväksyntää (hyvaksyPaiva): kanta hylkää keskeneräiset päivät (pv_paivat_julkaisu)
//  * vienti käyttää kannan funktiota kt_vie_ehdotus (lukitus, korvausten esto ja hyväksytty päivä tarkistetaan atomisesti);
//    viety kysymys jää luonnokseksi ja päivä pitää tarkistaa ja hyväksyä kuten ennenkin
//  * tästä voi muuttaa vain kytkintä uutisajo; muut kytkimet (nakyvyys, automaattivalinta, etusivun_nosto) vaativat
//    erillisen julkaisupäätöksen eivätkä ole muutettavissa tästä näkymästä.
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@juntti/db";
import { supabaseFromCookies } from "@/lib/supabase-server";
import { helsinkiTanaan } from "@/lib/paivan-visa";
import { hyvaksyPaiva } from "../paivan-visa/paiva/actions";

type Tulos = { ok: true } | { ok: false; error: string };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = () => getSupabaseAdmin() as any;

async function kayttaja(): Promise<string> {
  const sb = await supabaseFromCookies();
  const { data } = await sb.auth.getUser();
  return data.user?.email ?? "admin";
}

function virhe(e: { message?: string } | null, oletus = "Tallennus epäonnistui."): Tulos {
  const m = (e?.message ?? oletus).replace(/^(Päivän visa|Kahvitauko) \d{4}-\d{2}-\d{2}:? /, "");
  return { ok: false, error: m.charAt(0).toUpperCase() + m.slice(1) };
}

function paivita(pvm?: string) {
  revalidatePath("/kahvitauko");
  if (pvm) revalidatePath(`/paivan-visa/paiva/${pvm}`);
}

/** Uutisajon pysäytyskytkin. Pysäytys kirjataan tapahtumaksi; käynnissä oleva ajo pysähtyy ennen seuraavaa mallikutsua. */
export async function asetaUutisajo(paalla: boolean): Promise<Tulos> {
  const kuka = await kayttaja();
  const { error } = await db().from("kahvitauko_kytkimet")
    .update({ paalla, muuttaja: kuka, muutettu_at: new Date().toISOString() }).eq("avain", "uutisajo");
  if (error) return virhe(error);
  await db().from("kahvitauko_tapahtumat").insert({
    pvm: helsinkiTanaan(), tyyppi: "pysaytys", viesti: paalla ? `Uutisajo käynnistettiin (${kuka})` : `Uutisajo pysäytettiin (${kuka})`,
  });
  paivita();
  return { ok: true };
}

export type EraTulos = { pvm: string; ok: boolean; viesti: string };

/** Erähyväksyntä: sama 2.0-hyväksyntä päivä kerrallaan. Kanta hylkää keskeneräiset (alle 7/7 tarkistettu, rajat). */
export async function hyvaksyValitut(pvmt: string[]): Promise<EraTulos[]> {
  const tulokset: EraTulos[] = [];
  for (const pvm of [...new Set(pvmt)].filter((p) => ISO.test(p)).sort()) {
    const r = await hyvaksyPaiva(pvm);
    tulokset.push({ pvm, ok: r.ok, viesti: r.ok ? "Hyväksytty" : r.error });
  }
  paivita();
  return tulokset;
}

export async function asetaKorvaustenEsto(pvm: string, esto: boolean): Promise<Tulos> {
  if (!ISO.test(pvm)) return { ok: false, error: "Päivä puuttuu." };
  const { error } = await db().from("paivan_visa_paivat").update({ korvaukset_estetty: esto }).eq("pvm", pvm);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

/** Lukitse tai avaa kysymys. Lukittua kohtaa ei voi korvata ehdotuksella eikä muokata avaamatta lukitusta. */
export async function asetaLukitus(pvm: string, nro: number, lukittu: boolean): Promise<Tulos> {
  if (!ISO.test(pvm) || nro < 1 || nro > 7) return { ok: false, error: "Päivä tai kysymys puuttuu." };
  const { data: p } = await db().from("paivan_visa_paivat").select("tila").eq("pvm", pvm).maybeSingle();
  if (p?.tila === "julkaistu") return { ok: false, error: "Päivä on hyväksytty. Peru hyväksyntä ennen lukituksen muutosta." };
  const { error } = await db().from("paivan_visa_kysymykset").update({ lukittu }).eq("pvm", pvm).eq("nro", nro);
  if (error) return virhe(error);
  paivita(pvm);
  return { ok: true };
}

/** Vie ehdotus päivään luonnokseksi (kt_vie_ehdotus). Ei hyväksy eikä merkitse tarkistetuksi. */
export async function vieEhdotus(id: string): Promise<Tulos> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, error: "Ehdotus puuttuu." };
  const { data: e } = await db().from("kahvitauko_ehdotukset").select("pvm").eq("id", id).maybeSingle();
  const { error } = await db().rpc("kt_vie_ehdotus", { ehdotus: id, vieja: await kayttaja() });
  if (error) return virhe(error, "Vienti epäonnistui.");
  paivita(e?.pvm);
  return { ok: true };
}

export async function kuittaaHalytys(id: number): Promise<Tulos> {
  const { error } = await db().from("kahvitauko_tapahtumat").update({ kuitattu_at: new Date().toISOString() }).eq("id", id);
  if (error) return virhe(error);
  paivita();
  return { ok: true };
}
