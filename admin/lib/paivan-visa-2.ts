// PÄIVÄN VISA 2.0 — adminin datan kokoaja (vain palvelin; service role). Toteutusbrief 9.12.2026, vaihe 1.
// Tyypit ja selaimessakin ajettavat tarkistukset: lib/paivan-visa-2-yhteiset.ts.

import { createHmac } from "node:crypto";
import { getSupabaseAdmin } from "@juntti/db";
import { haePaivat, lisaaPaivia, TIETONIEKKA_URL } from "@/lib/paivan-visa";
import {
  LAHTEEN_NIMI, PAIKAN_NIMI, vastausvuodot,
  type Kansi, type Kysymys, type PaivaRivi, type Tarkistus,
} from "@/lib/paivan-visa-2-yhteiset";

export * from "@/lib/paivan-visa-2-yhteiset";

// Uudet taulut eivät ole kaikissa types.ts-kopioissa (admin kääntää paketin @juntti/db kautta), joten haut
// tehdään tyypittämättömällä asiakkaalla ja rivit tyypitetään tässä tiedostossa.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = () => getSupabaseAdmin() as any;

/** Kannen esikatselun allekirjoitus (sama laskenta: apps/tietoniekka/lib/tanaan/kansiAvain.ts). */
export function kansiAvain(pvm: string): string | null {
  const salaisuus = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!salaisuus) return null;
  return createHmac("sha256", salaisuus).update(`kansi:${pvm}`).digest("hex").slice(0, 32);
}

/** Tietoniekan osoite kannen upotukseen: adminin haaraesikatselussa saman haaran tietoniekka-esikatselu. */
export function kansiUrl(pvm: string): string | null {
  const avain = kansiAvain(pvm);
  if (!avain) return null;
  const haara = process.env.VERCEL_GIT_COMMIT_REF;
  const pohja = process.env.VERCEL_ENV === "preview" && haara && haara !== "main"
    ? `https://tietoniekka-git-${haara.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-lakeboodoms-projects.vercel.app`
    : TIETONIEKKA_URL;
  return `${pohja}/esikatselu/paivan-visa-kansi?pvm=${pvm}&avain=${avain}`;
}

export type PaivaNakyma = {
  pvm: string;
  paiva: PaivaRivi | null;
  kysymykset: Kysymys[];
  /** nro → { vastauksia, oikein_pct } nykyiselle versiolle */
  oikein: Record<number, { vastauksia: number; pct: number }>;
  /** quiz_id → otsikko (lähde- ja jatkovisat) */
  visat: Record<string, { title: string; slug: string }>;
  /** Kalenterin Päivän visa tälle päivälle (nykyinen Päivän visa -admin). */
  kalenteri: { id: string; title: string } | null;
  /** Kannan julkaisukelpoisuus (pv_paivan_virheet). */
  kannanVirheet: string[];
  tarkistukset: Tarkistus[];
};

export async function haePaivaNakyma(pvm: string, siteId: string): Promise<PaivaNakyma> {
  const db = sb();
  const [{ data: paiva }, { data: kys }, { data: oikein }, { data: edelliset }, kal] = await Promise.all([
    db.from("paivan_visa_paivat").select("pvm, tila, juhla, kansi, loppi, julkaistu_at, hyvaksyja").eq("pvm", pvm).maybeSingle(),
    db.from("paivan_visa_kysymykset").select("*").eq("pvm", pvm).order("nro"),
    db.from("paivan_visa_oikein").select("nro, versio, vastauksia, oikein_pct").eq("pvm", pvm),
    db.from("paivan_visa_kysymykset").select("pvm, nro, aihe, quiz_id, question_id, jatko")
      .gte("pvm", lisaaPaivia(pvm, -7)).lt("pvm", pvm),
    haePaivat(siteId, pvm, pvm).catch(() => ({ paivat: [] as Array<{ visa: { id: string; title: string } | null }> })),
  ]);
  const kysymykset = (kys ?? []) as Kysymys[];

  const visaIdt = new Set<string>();
  for (const k of kysymykset) {
    if (k.quiz_id) visaIdt.add(k.quiz_id);
    if (k.jatko?.quiz_id) visaIdt.add(k.jatko.quiz_id);
  }
  const visat: PaivaNakyma["visat"] = {};
  if (visaIdt.size) {
    const { data } = await db.from("quizzes").select("id, title, slug").in("id", [...visaIdt]);
    for (const v of data ?? []) visat[v.id] = { title: v.title, slug: v.slug };
  }

  const oik: PaivaNakyma["oikein"] = {};
  for (const r of (oikein ?? []) as Array<{ nro: number; versio: number; vastauksia: number; oikein_pct: number }>) {
    const k = kysymykset.find((x) => x.nro === r.nro);
    if (k && k.versio === r.versio) oik[r.nro] = { vastauksia: r.vastauksia, pct: r.oikein_pct };
  }

  let kannanVirheet: string[] = [];
  if (paiva) {
    const { data } = await db.rpc("pv_paivan_virheet", { p_pvm: pvm });
    kannanVirheet = (data as string[] | null) ?? [];
  }

  const kalVisa = kal.paivat[0]?.visa ?? null;
  const kalenteri = kalVisa ? { id: kalVisa.id, title: kalVisa.title } : null;

  const tarkistukset = kokoaTarkistukset({
    paiva: paiva as PaivaRivi | null, kysymykset, visat, kalenteri, kannanVirheet,
    edelliset: (edelliset ?? []) as Array<Pick<Kysymys, "pvm" | "nro" | "aihe" | "quiz_id" | "question_id" | "jatko">>,
  });

  return { pvm, paiva: paiva as PaivaRivi | null, kysymykset, oikein: oik, visat, kalenteri, kannanVirheet, tarkistukset };
}

function kokoaTarkistukset(a: {
  paiva: PaivaRivi | null;
  kysymykset: Kysymys[];
  visat: PaivaNakyma["visat"];
  kalenteri: PaivaNakyma["kalenteri"];
  kannanVirheet: string[];
  edelliset: Array<Pick<Kysymys, "pvm" | "nro" | "aihe" | "quiz_id" | "question_id" | "jatko">>;
}): Tarkistus[] {
  const t: Tarkistus[] = [];
  const { paiva, kysymykset } = a;
  if (!paiva) return t;

  // 1. Merkkirajat ja rakenne (kanta hylkää ylitykset tallennettaessa; tässä keskeneräisyys).
  const rakenne = a.kannanVirheet.filter((v) => !/ei ole tarkistettu$/.test(v));
  if (rakenne.length) rakenne.forEach((v) => t.push({ taso: "virhe", teksti: v }));
  else t.push({ taso: "ok", teksti: "Merkkirajat ja rakenne kunnossa" });

  // 2. Vastausvuoto
  const vuodot = vastausvuodot(paiva.kansi as Kansi | null, kysymykset);
  if (vuodot.length) t.push(...vuodot);
  else t.push({ taso: "ok", teksti: "Kansi, juonnot ja muut kysymykset eivät paljasta vastauksia" });

  // 3. Kuvat ja oikeudet
  const kansi = paiva.kansi as Kansi | null;
  const kansiKuvat = [kansi?.paajuttu, ...(kansi?.laatat ?? [])].filter((x) => x?.kuva);
  const kysKuvat = kysymykset.filter((k) => k.kuva);
  if (!kansiKuvat.length && !kysKuvat.length) t.push({ taso: "varoitus", teksti: "Päivältä puuttuu kuva (pääjuttu tai synttärit)" });
  if (kansi?.paajuttu?.kuva && !kansi.paajuttu.kuva_oikeus) t.push({ taso: "varoitus", teksti: "Pääjutun kuvan käyttöoikeus merkitsemättä" });
  (kansi?.laatat ?? []).forEach((l, i) => {
    if (l.kuva && !l.kuva_oikeus) t.push({ taso: "varoitus", teksti: `Laatan ${i + 1} kuvan käyttöoikeus merkitsemättä` });
  });
  kysKuvat.filter((k) => !k.kuva_oikeus).forEach((k) => t.push({ taso: "varoitus", teksti: `Kysymyksen ${k.nro} kuvan käyttöoikeus merkitsemättä` }));

  // 4. Päivän visa -paikka: piilotus jatkovisasta ja kalenterin visa
  for (const k of kysymykset.filter((x) => x.paikka === "paivan_visa")) {
    const visa = k.quiz_id ? a.visat[k.quiz_id]?.title ?? "tuntematon visa" : null;
    if (!k.question_id) t.push({ taso: "virhe", teksti: `Kysymys ${k.nro} (Päivän visa) ei viittaa visan kysymykseen: piilotus jatkovisasta ei toimi` });
    else t.push({ taso: "tieto", teksti: `Kysymys ${k.nro} on myös visassa ${visa}: piilotetaan visasta tänään` });
    if (a.kalenteri && k.quiz_id && k.quiz_id !== a.kalenteri.id) {
      t.push({ taso: "varoitus", teksti: `Kalenterin Päivän visa on "${a.kalenteri.title}", mutta kysymys ${k.nro} on visasta ${visa}` });
    }
  }

  // 5. Synttärit
  for (const k of kysymykset.filter((x) => x.paikka === "synttarit")) {
    const jatko = k.jatko?.quiz_id ? a.visat[k.jatko.quiz_id]?.title : null;
    t.push({
      taso: "tieto",
      teksti: `Synttärit: ${k.question_id ? "kysymys henkilövisasta" : "uusi kysymys"}${jatko ? `, jatkona ${jatko}` : ", henkilöllä ei omaa visaa"}`,
    });
  }

  // 6. Sama henkilö tai aihe edellisen 7 päivän aikana
  const norm = (s: string | null) => (s ?? "").trim().toLowerCase();
  for (const k of kysymykset) {
    const osuma = a.edelliset.find((e) =>
      (k.aihe && norm(e.aihe) === norm(k.aihe)) ||
      (k.question_id && e.question_id === k.question_id) ||
      (k.quiz_id && e.quiz_id === k.quiz_id) ||
      (k.jatko?.quiz_id && e.jatko?.quiz_id === k.jatko.quiz_id));
    if (osuma) {
      const d = new Date(`${osuma.pvm}T12:00:00Z`);
      t.push({ taso: "varoitus", teksti: `Kysymyksen ${k.nro} aihe${k.aihe ? ` "${k.aihe}"` : ""} oli jo ${d.getUTCDate()}.${d.getUTCMonth() + 1}. (kysymys ${osuma.nro})` });
    }
  }
  if (!t.some((x) => x.teksti.includes(" oli jo "))) t.push({ taso: "ok", teksti: "Sama henkilö tai aihe ei toistu edellisen 7 päivän aikana" });

  return t;
}

export function lahdeTeksti(k: Kysymys, visat: PaivaNakyma["visat"]): string {
  const osat = [k.lahde_tyyppi ? LAHTEEN_NIMI[k.lahde_tyyppi] ?? k.lahde_tyyppi : null];
  if (k.quiz_id) osat.push(visat[k.quiz_id]?.title ?? null);
  if (k.tekija && k.tekija !== "siemen") osat.push(k.tekija);
  return osat.filter(Boolean).join(" · ") || PAIKAN_NIMI[k.paikka];
}

// ── Kuukausi ──────────────────────────────────────────────────────────────────────────────────────────────────

export type KuukausiPaiva = {
  pvm: string;
  tila: "luonnos" | "julkaistu" | null;
  /** 7 paikkaa: julkaistu / tarkistettu / luonnos / tyhja */
  ruudut: Array<"julkaistu" | "tarkistettu" | "luonnos" | "tyhja">;
  otsikko: string | null;
};

export async function haeKuukausi(vuosi: number, kk: number): Promise<KuukausiPaiva[]> {
  const alku = `${vuosi}-${String(kk).padStart(2, "0")}-01`;
  const loppu = lisaaPaivia(`${kk === 12 ? vuosi + 1 : vuosi}-${String(kk === 12 ? 1 : kk + 1).padStart(2, "0")}-01`, -1);
  const db = sb();
  const [{ data: paivat }, { data: kys }] = await Promise.all([
    db.from("paivan_visa_paivat").select("pvm, tila, kansi").gte("pvm", alku).lte("pvm", loppu),
    db.from("paivan_visa_kysymykset").select("pvm, nro, tila").gte("pvm", alku).lte("pvm", loppu),
  ]);
  const tulos: KuukausiPaiva[] = [];
  for (let d = alku; d <= loppu; d = lisaaPaivia(d, 1)) {
    const p = (paivat ?? []).find((x: { pvm: string }) => x.pvm === d) as { pvm: string; tila: "luonnos" | "julkaistu"; kansi: Kansi | null } | undefined;
    const rivit = ((kys ?? []) as Array<{ pvm: string; nro: number; tila: string }>).filter((x) => x.pvm === d);
    const ruudut = Array.from({ length: 7 }, (_, i) => {
      const r = rivit.find((x) => x.nro === i + 1);
      if (!r || r.tila === "tyhja") return "tyhja" as const;
      if (p?.tila === "julkaistu") return "julkaistu" as const;
      return r.tila as "tarkistettu" | "luonnos";
    });
    const pj = p?.kansi?.paajuttu;
    tulos.push({ pvm: d, tila: p?.tila ?? null, ruudut, otsikko: pj ? (pj.rivit?.join(" ") || pj.karki) : null });
  }
  return tulos;
}
