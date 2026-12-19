// PÄIVÄN VISA 2.0 — adminin yhteiset tyypit, rajat ja tarkistukset (selain + palvelin). Toteutusbrief 9.12.2026, vaihe 1.
// Kanta: paivan_visa_paivat + paivan_visa_kysymykset (supabase/migrations/20261218_paivan_visa_2.sql). Kanta hylkää
// merkkirajojen ylitykset tallennettaessa; samat rajat näytetään lomakkeessa laskureina.

import type { Kohdistus } from "@juntti/kahvitauko";

export type Paikka = "ajankohtaista" | "paivan_visa" | "synttarit" | "tana_paivana" | "pelimuoto";
export type KysymyksenTila = "tyhja" | "luonnos" | "tarkistettu";

export const PAIKAN_NIMI: Record<Paikka, string> = {
  ajankohtaista: "Ajankohtaista",
  paivan_visa: "Päivän visa",
  synttarit: "Synttärit",
  tana_paivana: "Tänä päivänä",
  pelimuoto: "Pelimuoto",
};

export const LAHTEEN_NIMI: Record<string, string> = {
  viikkoajo: "Cowork · viikkoajo",
  kuukausiajo: "Cowork · kuukausiajo",
  kalenteri: "Kalenteri",
  synttarit: "Synttärit",
  wikipedia: "Wikipedia",
  breaking: "Yllätysuutinen",
  kasin: "Käsin",
};

/** Oletuspaikat uudelle päivälle (brief luku 1). */
export const OLETUSPAIKAT: Paikka[] = ["ajankohtaista", "ajankohtaista", "paivan_visa", "synttarit", "tana_paivana", "tana_paivana", "pelimuoto"];

export const RAJAT = {
  juonto: 80, kysymys: 140, saanto: 80, vaihtoehto: 60, selitys: 400, aihe: 60, lahde: 40, jatko: 40,
  kumpiTeksti: 30, kumpiArvo: 20, kohde: 30, kohdeArvo: 20, kuvaAlt: 120, kuvaOikeus: 160,
  karki: 48, rivi: 12, tarra: 24, nauhaA: 32, nauhaB: 48, laattaOtsikko: 28, laattaAlarivi: 56, koukku: 20, myos: 32, juhla: 40,
} as const;

export type Peli =
  | { muoto: "kumpi"; a: { teksti: string; arvo: string }; b: { teksti: string; arvo: string }; oikea: 0 | 1 }
  | { muoto: "jarjesta"; kohteet: Array<{ teksti: string; arvo: string; sija: number }> };

export type Jatko = { teksti: string; quiz_id?: string | null; url?: string | null };

export type Kysymys = {
  pvm: string;
  nro: number;
  paikka: Paikka;
  lahde_tyyppi: string | null;
  quiz_id: string | null;
  question_id: string | null;
  lahde_url: string | null;
  aihe: string | null;
  juonto: string | null;
  kysymys: string | null;
  vaihtoehdot: string[] | null;
  oikea: number | null;
  selitys: string | null;
  lahde_nimi: string | null;
  jatko: Jatko | null;
  kuva: string | null;
  kuva_alt: string | null;
  kuva_oikeus: string | null;
  teksti: unknown;
  peli: Peli | null;
  tila: KysymyksenTila;
  versio: number;
  tekija: string | null;
  updated_at: string;
  /** Kahvitauko: käsin lukittu kohta (ehdotus ei voi korvata; muokkaus vaatii lukituksen avaamisen). */
  lukittu?: boolean;
};

export type KansiKuva = { kuva?: string | null; kuva_alt?: string | null; kuva_oikeus?: string | null };
export type Kansi = {
  malli: "taysi" | "kaksi" | "yksi";
  paajuttu: { karki: string; rivit: string[]; tarra: string | null } & KansiKuva;
  nauha: { a: string; b: string } | null;
  laatat: Array<{ otsikko: string; alarivi: string; koukku: string | null } & KansiKuva>;
  myos: string[] | null;
  /** Kahvitauko: kannen nostojen kysymysnumerot (versio 1). Puuttuu = tavallinen aloitusnappi. */
  kohdistus?: Kohdistus | null;
};

export type PaivaRivi = {
  pvm: string;
  tila: "luonnos" | "julkaistu";
  juhla: string | null;
  kansi: Kansi | null;
  loppi: string[];
  julkaistu_at: string | null;
  hyvaksyja: string | null;
};

export type Tarkistus = { taso: "ok" | "varoitus" | "virhe" | "tieto"; teksti: string };

/** Oikea vastaus tekstinä (vuototarkistus ja lista). Järjestä-pelillä ei yhtä vastausta. */
export function oikeaVastaus(k: Kysymys): string | null {
  if (k.paikka === "pelimuoto") {
    if (k.peli?.muoto === "kumpi") return k.peli.oikea === 0 ? k.peli.a.teksti : k.peli.b.teksti;
    return null;
  }
  return k.vaihtoehdot && k.oikea != null ? k.vaihtoehdot[k.oikea] ?? null : null;
}

// ── Vastausvuoto (yksinkertainen tekstivertailu, brief luku 3) ────────────────────────────────────────────────
// Vastaus vuotaa, jos sen jokainen merkitsevä sana löytyy kohdetekstistä sanan alkuna (taivutus: sanan loppu
// saa vaihdella, esim. "Lontoossa" ↔ "Lontooseen"). Alle 3 merkin vastauksia ("M", "Q") ei voi tarkistaa luotettavasti.

const normalisoi = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function vartalot(vastaus: string): string[] | null {
  const sanat = normalisoi(vastaus).split(" ").filter(Boolean);
  if (sanat.join("").length < 3) return null;
  const merkitsevat = sanat.filter((w) => w.length >= 3 || /\d/.test(w));
  if (!merkitsevat.length) return null;
  return merkitsevat.map((w) => (w.length <= 4 || /\d/.test(w) ? w : w.slice(0, Math.max(4, w.length - 3))));
}

function loytyy(vartalot: string[], teksti: string, lyhytTarkka: boolean): boolean {
  const sanat = normalisoi(teksti).split(" ");
  return vartalot.every((v) =>
    sanat.some((w) => (v.length <= 4 && lyhytTarkka ? w === v || (v.length === 4 && w.startsWith(v)) : w.startsWith(v))),
  );
}

type Kohde = { missa: string; teksti: string };

function kannenTekstit(kansi: Kansi | null): Kohde[] {
  if (!kansi) return [];
  const t: Kohde[] = [];
  const pj = kansi.paajuttu;
  t.push({ missa: "kannen pääjutussa", teksti: [pj.karki, ...(pj.rivit ?? []), pj.tarra ?? ""].join(" ") });
  if (kansi.nauha) t.push({ missa: "kannen nauhassa", teksti: `${kansi.nauha.a} ${kansi.nauha.b}` });
  (kansi.laatat ?? []).forEach((l, i) => t.push({ missa: `kannen laatassa ${i + 1}`, teksti: `${l.otsikko} ${l.alarivi} ${l.koukku ?? ""}` }));
  if (kansi.myos?.length) t.push({ missa: "kannen Myös tänään -rivillä", teksti: kansi.myos.join(" ") });
  return t;
}

function pelinTekstit(k: Kysymys): string {
  if (!k.peli) return "";
  if (k.peli.muoto === "kumpi") return `${k.peli.a.teksti} ${k.peli.b.teksti}`;
  return k.peli.kohteet.map((x) => x.teksti).join(" ");
}

/** Vastausvuodot: kansi, juonnot, kysymykset, muiden vaihtoehdot ja aiempien kysymysten selitykset. */
export function vastausvuodot(kansi: Kansi | null, kysymykset: Kysymys[]): Tarkistus[] {
  const tulos: Tarkistus[] = [];
  const kansiKohteet = kannenTekstit(kansi);
  for (const k of kysymykset) {
    const vastaus = oikeaVastaus(k);
    if (!vastaus) continue;
    const v = vartalot(vastaus);
    if (!v) continue;
    const osumat: string[] = [];
    for (const c of kansiKohteet) if (loytyy(v, c.teksti, true)) osumat.push(c.missa);
    for (const m of kysymykset) {
      if (m.juonto && loytyy(v, m.juonto, true)) osumat.push(m.nro === k.nro ? "omassa juonnossa" : `kysymyksen ${m.nro} juonnossa`);
      if (m.kysymys && loytyy(v, m.kysymys, true)) osumat.push(m.nro === k.nro ? "omassa kysymystekstissä" : `kysymyksen ${m.nro} tekstissä`);
      if (m.nro === k.nro) continue;
      const muut = m.paikka === "pelimuoto" ? pelinTekstit(m) : (m.vaihtoehdot ?? []).join(" ");
      if (muut && loytyy(v, muut, true)) osumat.push(`kysymyksen ${m.nro} vaihtoehdoissa`);
      if (m.nro < k.nro && m.selitys && loytyy(v, m.selitys, true)) osumat.push(`kysymyksen ${m.nro} selityksessä`);
    }
    if (osumat.length) {
      tulos.push({ taso: "virhe", teksti: `Kysymyksen ${k.nro} vastaus "${vastaus}" näkyy ${[...new Set(osumat)].join(", ")}` });
    }
  }
  return tulos;
}

/** Merkkimäärä ja raja lomakkeen laskuriin. */
export function laskuri(arvo: string | null | undefined, raja: number) {
  const n = (arvo ?? "").length;
  return { n, raja, yli: n > raja };
}

export function paivaTeksti(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`);
  const vp = ["sunnuntai", "maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"][d.getUTCDay()];
  return { pitka: `${vp[0].toUpperCase()}${vp.slice(1)} ${d.getUTCDate()}.${d.getUTCMonth() + 1}.${d.getUTCFullYear()}`, lyhyt: `${d.getUTCDate()}.${d.getUTCMonth() + 1}.` };
}
