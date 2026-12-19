// KAHVITAUKO 1.1 — toimituksen kantarajapinnan toteutukset.
//  * MuistiVarasto: testit (sama sääntö kuin kannan uniikilla indeksillä: yksi käynnissä oleva ajo per päivä ja tyyppi).
//  * SupabaseVarasto: paikallinen testikanta tai myöhemmin tuotanto REST:n kautta (service role). Kirjoittaa vain
//    tauluihin kahvitauko_ajot, kahvitauko_ehdotukset ja kahvitauko_tapahtumat; päivät, kysymykset ja kytkimet luetaan.
import { randomUUID } from "node:crypto";
import type { Kytkin, TapahtumanTyyppi } from "../tyypit";
import {
  SamanaikainenAjo,
  type AjoRivi, type AjonPaatos, type EhdotusRivi, type Varasto, type VarastonKysymys, type VarastonPaiva,
} from "./tyypit";

export type MuistinAjo = AjoRivi & Partial<Omit<AjonPaatos, "tila">> & { id: string; alkoi: string };
export type MuistinEhdotus = EhdotusRivi & { id: string };
export type MuistinTapahtuma = { pvm: string; tyyppi: TapahtumanTyyppi; viesti: string };

export class MuistiVarasto implements Varasto {
  kytkimet: Record<Kytkin, boolean> = { nakyvyys: false, uutisajo: true, automaattivalinta: false, etusivun_nosto: false };
  paivat = new Map<string, VarastonPaiva>();
  ajot: MuistinAjo[] = [];
  ehdotukset: MuistinEhdotus[] = [];
  tapahtumat: MuistinTapahtuma[] = [];
  /** Kytkimen lukukerrat (pysäytystesti voi kääntää kytkimen kesken ajon). */
  kytkinLuettu = 0;
  kytkinKoukku?: (n: number) => void;

  async kytkin(k: Kytkin) {
    this.kytkinLuettu++;
    this.kytkinKoukku?.(this.kytkinLuettu);
    return this.kytkimet[k];
  }
  async haePaiva(pvm: string) {
    const p = this.paivat.get(pvm);
    return p ? (JSON.parse(JSON.stringify(p)) as VarastonPaiva) : null;
  }
  async haeAiheet(alku: string, loppu: string) {
    return [...this.paivat.values()].filter((p) => p.pvm >= alku && p.pvm <= loppu).map((p) => ({ pvm: p.pvm, aiheet: p.kysymykset.map((k) => k.aihe) }));
  }
  async kulut(pvm: string, pilotinAlku: string) {
    const summa = (r: MuistinAjo[]) => r.reduce((s, a) => s + (a.hinta_usd ?? 0), 0);
    return {
      paiva: summa(this.ajot.filter((a) => a.pvm === pvm)),
      pilotti: summa(this.ajot.filter((a) => a.pvm >= pilotinAlku)),
      kuukausi: summa(this.ajot.filter((a) => a.pvm.slice(0, 7) === pvm.slice(0, 7))),
      tuntemattomia: this.ajot.filter((a) => a.tila !== "kaynnissa" && a.hinta_usd === null).length,
    };
  }
  async aloitaAjo(r: AjoRivi) {
    if (this.ajot.some((a) => a.pvm === r.pvm && a.tyyppi === r.tyyppi && a.tila === "kaynnissa")) throw new SamanaikainenAjo("kaynnissa");
    const id = randomUUID();
    this.ajot.push({ ...r, id, alkoi: new Date().toISOString() });
    return id;
  }
  async kirjaaAjo(r: AjoRivi & Partial<Omit<AjonPaatos, "tila">>) {
    const id = randomUUID();
    this.ajot.push({ ...r, id, alkoi: new Date().toISOString() });
    return id;
  }
  async paataAjo(id: string, p: AjonPaatos) {
    const a = this.ajot.find((x) => x.id === id);
    if (a) Object.assign(a, p);
  }
  async lisaaEhdotus(e: EhdotusRivi) {
    const id = randomUUID();
    this.ehdotukset.push({ ...JSON.parse(JSON.stringify(e)), id });
    return id;
  }
  async paivitaEhdotus(id: string, osa: Partial<EhdotusRivi>) {
    const e = this.ehdotukset.find((x) => x.id === id);
    if (e) Object.assign(e, osa);
  }
  async lisaaTapahtuma(pvm: string, tyyppi: TapahtumanTyyppi, viesti: string) {
    this.tapahtumat.push({ pvm, tyyppi, viesti });
  }
  async vanhennaEhdotukset(pvm: string, paitsiAjo: string) {
    const r = this.ehdotukset.filter((e) => e.pvm === pvm && e.ajo_id !== paitsiAjo && (e.tila === "ehdotus" || e.tila === "valittu"));
    r.forEach((e) => (e.tila = "vanhentunut"));
    return r.length;
  }
}

// ── Supabase (REST) ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Minimaalinen asiakasrajapinta (supabase-js:n SupabaseClient täyttää tämän). Ei riippuvuutta pakettiin. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SupabaseAsiakas = { from(t: string): any };

type KysymysKanta = VarastonKysymys & { pvm: string };

export class SupabaseVarasto implements Varasto {
  constructor(private sb: SupabaseAsiakas) {}

  private static tarkista<T>(r: { data: T; error: { message: string; code?: string } | null }, mita: string): T {
    if (r.error) throw new Error(`${mita}: ${r.error.message}`);
    return r.data;
  }

  async kytkin(k: Kytkin) {
    const d = SupabaseVarasto.tarkista(await this.sb.from("kahvitauko_kytkimet").select("paalla").eq("avain", k).maybeSingle(), "Kytkin");
    return (d as { paalla: boolean } | null)?.paalla === true;
  }

  async haePaiva(pvm: string): Promise<VarastonPaiva | null> {
    const p = SupabaseVarasto.tarkista(await this.sb.from("paivan_visa_paivat")
      .select("pvm, tila, korvaukset_estetty, painos, kansi, loppi").eq("pvm", pvm).maybeSingle(), "Päivä") as Omit<VarastonPaiva, "kysymykset"> | null;
    if (!p) return null;
    const k = SupabaseVarasto.tarkista(await this.sb.from("paivan_visa_kysymykset")
      .select("nro, paikka, aihe, juonto, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, lahde_url, jatko, kuva, kuva_alt, kuva_oikeus, peli, quiz_id, question_id, tila, lukittu")
      .eq("pvm", pvm).order("nro"), "Kysymykset") as VarastonKysymys[];
    return { ...p, loppi: p.loppi ?? [], kysymykset: k ?? [] };
  }

  async haeAiheet(alku: string, loppu: string) {
    const r = SupabaseVarasto.tarkista(await this.sb.from("paivan_visa_kysymykset").select("pvm, aihe").gte("pvm", alku).lte("pvm", loppu), "Aiheet") as Array<Pick<KysymysKanta, "pvm" | "aihe">>;
    const m = new Map<string, Array<string | null>>();
    for (const x of r ?? []) m.set(x.pvm, [...(m.get(x.pvm) ?? []), x.aihe]);
    return [...m.entries()].map(([pvm, aiheet]) => ({ pvm, aiheet }));
  }

  async kulut(pvm: string, pilotinAlku: string) {
    const r = SupabaseVarasto.tarkista(await this.sb.from("kahvitauko_ajot").select("pvm, tila, hinta_usd").gte("pvm", [pilotinAlku, `${pvm.slice(0, 7)}-01`].sort()[0]), "Kulut") as Array<{ pvm: string; tila: string; hinta_usd: number | string | null }>;
    const n = (x: number | string | null) => (x == null ? 0 : Number(x));
    return {
      paiva: (r ?? []).filter((a) => a.pvm === pvm).reduce((s, a) => s + n(a.hinta_usd), 0),
      pilotti: (r ?? []).filter((a) => a.pvm >= pilotinAlku).reduce((s, a) => s + n(a.hinta_usd), 0),
      kuukausi: (r ?? []).filter((a) => a.pvm.slice(0, 7) === pvm.slice(0, 7)).reduce((s, a) => s + n(a.hinta_usd), 0),
      tuntemattomia: (r ?? []).filter((a) => a.tila !== "kaynnissa" && a.hinta_usd == null).length,
    };
  }

  async aloitaAjo(r: AjoRivi) {
    const res = await this.sb.from("kahvitauko_ajot").insert({ ...r, tiedot: r.tiedot ?? {} }).select("id").single();
    if (res.error?.code === "23505") throw new SamanaikainenAjo(res.error.message);
    return (SupabaseVarasto.tarkista(res, "Ajon aloitus") as { id: string }).id;
  }

  async kirjaaAjo(r: AjoRivi & Partial<Omit<AjonPaatos, "tila">>) {
    const res = await this.sb.from("kahvitauko_ajot").insert({ ...r, tiedot: r.tiedot ?? {} }).select("id").single();
    return (SupabaseVarasto.tarkista(res, "Ajon kirjaus") as { id: string }).id;
  }

  async paataAjo(id: string, p: AjonPaatos) {
    SupabaseVarasto.tarkista(await this.sb.from("kahvitauko_ajot").update(p).eq("id", id), "Ajon päätös");
  }

  async lisaaEhdotus(e: EhdotusRivi) {
    const res = await this.sb.from("kahvitauko_ehdotukset").insert(e).select("id").single();
    return (SupabaseVarasto.tarkista(res, "Ehdotus") as { id: string }).id;
  }

  async paivitaEhdotus(id: string, osa: Partial<EhdotusRivi>) {
    SupabaseVarasto.tarkista(await this.sb.from("kahvitauko_ehdotukset").update(osa).eq("id", id), "Ehdotuksen päivitys");
  }

  async vanhennaEhdotukset(pvm: string, paitsiAjo: string) {
    const r = SupabaseVarasto.tarkista(await this.sb.from("kahvitauko_ehdotukset").update({ tila: "vanhentunut" })
      .eq("pvm", pvm).neq("ajo_id", paitsiAjo).in("tila", ["ehdotus", "valittu"]).select("id"), "Ehdotusten vanhennus") as unknown[] | null;
    return r?.length ?? 0;
  }

  async lisaaTapahtuma(pvm: string, tyyppi: TapahtumanTyyppi, viesti: string) {
    SupabaseVarasto.tarkista(await this.sb.from("kahvitauko_tapahtumat").insert({ pvm, tyyppi, viesti: viesti.slice(0, 1000) }), "Tapahtuma");
  }
}
