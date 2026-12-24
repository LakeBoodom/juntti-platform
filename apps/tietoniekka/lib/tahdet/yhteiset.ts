// Tähdet ja legendat: palvelimen ja selaimen yhteiset apurit (ei kantahakuja).
import { henkiloSlug } from "@/lib/henkiloSlug";
import { ARVOITUKSET, TAHDET, TEEMAVISAT, type Arvoitus } from "./sisalto";

/** Vertailumuoto: pienet kirjaimet, ei aksentteja (ä → a), vain kirjaimet ja numerot välilyönnein. */
export const normNimi = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Sukunimi vertailumuodossa (viimeinen sana ilman sulkeita): "Sanni (laulaja)" → "sanni". */
export function sukunimiAvain(nimi: string): string {
  const osat = normNimi(nimi.replace(/\s*\(.*?\)\s*/g, " ")).split(" ").filter(Boolean);
  return osat[osat.length - 1] ?? "";
}

/** Suomen päivä ISO-muodossa (selaimessa ja palvelimella). */
export const helsinkiIso = (nyt: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki", year: "numeric", month: "2-digit", day: "2-digit" }).format(nyt);

export function paivaIndeksi(iso: string): number {
  const [v, k, p] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(v, k - 1, p) / 86400000);
}

/** Päivän arvoitus: sama kaikille koko Suomen vuorokauden (esikatselussa kahdeksan esimerkkiä kiertävästi). */
export const arvoitusPaivalle = (iso: string): Arvoitus => ARVOITUKSET[paivaIndeksi(iso) % ARVOITUKSET.length];

/** Päivän teemavisa Tähtipeleissä. */
export const paivanTeema = (iso: string) => TEEMAVISAT[paivaIndeksi(iso) % TEEMAVISAT.length];

export function sekoita<T>(a: readonly T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Henkilösivun paluulinkki aiheeseen: nimestä johdettu henkilösivun slug → teemavisa. */
const TEEMA_HENKILOT = new Map<string, { slug: string; nimi: string }>();
for (const t of TEEMAVISAT)
  for (const q of t.kysymykset) {
    const h = TAHDET.find((x) => x.slug === q.slug);
    if (h && !TEEMA_HENKILOT.has(henkiloSlug(h.nimi))) TEEMA_HENKILOT.set(henkiloSlug(h.nimi), { slug: t.slug, nimi: t.nimi });
  }
const LAJITEEMA: Record<string, string> = { jaakiekko: "leijonalegendat" };
/** Ensin teemavisan kysymysten henkilöt, sitten lajin mukaan (jääkiekkoilija → Leijonalegendat). */
export function teemaHenkilolle(sivunSlug: string, laji?: string | null) {
  const suora = TEEMA_HENKILOT.get(sivunSlug);
  if (suora) return suora;
  const t = laji ? TEEMAVISAT.find((x) => x.slug === LAJITEEMA[laji.toLowerCase()]) : undefined;
  return t ? { slug: t.slug, nimi: t.nimi } : null;
}
