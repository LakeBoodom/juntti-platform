// KAHVITAUKO — oman kysymyspankin haku uutisaiheelle (Heikki 19.12.2026, kohta 4) ja jatkopelit tulosnäkymään.
// Pankin kysymykset on julkaistu ja tarkistettu, joten ne ovat halvin ja varmin tapa tehdä uutisesta kysymys: malli
// kirjoittaa vain juonnon. Haku on tavallista ohjelmakoodia (ei tekoälyä): aihesanan vartalo kysymyksessä, selityksessä
// tai visan nimessä/paikkakunnissa. Pisteytys suosii helppoja ja helposti lähestyttäviä kysymyksiä ja hylkää:
//  * kysymykset, joissa aihe on oikea vastaus (juonto paljastaisi vastauksen: "Presidentti Riihimäellä" + "Minkä kaupungin…?")
//  * kysymykset, joissa aihe on vain väärä vaihtoehto (ei liity aiheeseen)
//  * vuosiluku- ja lukuvastaukset (vältetään yksityiskohtaisia vuosilukuja), kuva- ja äänikysymykset
// Mittaus tuotantokannasta 19.12.2026: docs/KAHVITAUKO_UUTISKOUKKU.md.
import type { PankkiKysymys } from "./tyypit";

export type PankkiRivi = {
  question_id: string;
  quiz_id: string;
  quiz_nimi: string;
  quiz_paikkakunnat: string[] | null;
  quiz_tagit: string[] | null;
  kysymys: string;
  selitys: string | null;
  vastaukset: Array<{ text: string; is_correct: boolean }>;
  taso: number | null;
  tyyppi: string | null;
  kuva: string | null;
};

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFKC").toLowerCase();
const sisaltaa = (teksti: string | null | undefined, vartalot: string[]) => vartalot.some((v) => norm(teksti).includes(norm(v)));
const LUKU = /^\s*[-–]?\d[\d\s.,]*(\s*(%|m|km|metriä|kpl|vuotta|°C|€|euroa))?\s*$/i;

/** Pankkikysymyksen pisteet aiheelle (null = ei kelpaa). Vartalot: taivutusmuodot kattava alku, esim. "riihimä". */
export function pankkipisteet(r: PankkiRivi, vartalot: string[]): number | null {
  if (r.tyyppi && r.tyyppi !== "teksti") return null;
  if (r.kuva) return null;
  if (r.vastaukset.length !== 4 || r.vastaukset.filter((v) => v.is_correct).length !== 1) return null;
  const oikea = r.vastaukset.find((v) => v.is_correct)!.text;
  if (sisaltaa(oikea, vartalot)) return null; // juonto paljastaisi vastauksen
  if (LUKU.test(oikea)) return null; // vuosiluvut ja lukumäärät pois
  let p = 0;
  if (sisaltaa(r.kysymys, vartalot)) p += 50;
  // Visan aihe: paikkakunta- tai tagiosuma tai nimen alku ("Tampere – …") = visa käsittelee aihetta. Pelkkä maininta
  // nimen sisällä ("Renny Harlin – Riihimäen poika Hollywoodissa") ei tee visan kysymyksistä aiheen kysymyksiä.
  const nimenAlku = vartalot.some((v) => norm(r.quiz_nimi).startsWith(norm(v)));
  if (nimenAlku || (r.quiz_paikkakunnat ?? []).some((x) => sisaltaa(x, vartalot)) || (r.quiz_tagit ?? []).some((x) => sisaltaa(x, vartalot))) p += 30;
  else if (sisaltaa(r.quiz_nimi, vartalot)) p += 10;
  if (p === 0 && sisaltaa(r.selitys, vartalot)) p += 10;
  if (p < 30) return null; // pelkkä väärä vaihtoehto tai sivumaininta selityksessä ei riitä
  p += r.taso == null ? 0 : ({ 1: 15, 2: 10, 3: 5, 4: -5, 5: -15 } as Record<number, number>)[r.taso] ?? 0;
  if (r.kysymys.length > 120) p -= 5;
  return p;
}

/** Parhaat pankkikysymykset aiheelle, enintään yksi per visa (vaihtelu), pois jo käytetyt kysymykset. */
export function valitsePankista(rivit: PankkiRivi[], vartalot: string[], o: { maara?: number; kaytetyt?: string[] } = {}): PankkiKysymys[] {
  const kaytetyt = new Set(o.kaytetyt ?? []);
  const pisteytetyt = rivit
    .filter((r) => !kaytetyt.has(r.question_id))
    .map((r) => ({ r, p: pankkipisteet(r, vartalot) }))
    .filter((x): x is { r: PankkiRivi; p: number } => x.p != null)
    .sort((a, b) => b.p - a.p || a.r.question_id.localeCompare(b.r.question_id));
  const visat = new Set<string>();
  const tulos: PankkiKysymys[] = [];
  for (const { r } of pisteytetyt) {
    if (visat.has(r.quiz_id)) continue;
    visat.add(r.quiz_id);
    tulos.push({
      question_id: r.question_id, quiz_id: r.quiz_id, quiz_nimi: r.quiz_nimi, kysymys: r.kysymys,
      vaihtoehdot: r.vastaukset.map((v) => v.text), oikea: r.vastaukset.findIndex((v) => v.is_correct), selitys: r.selitys,
      osuma: vartalot.find((v) => sisaltaa(r.kysymys, [v]) || sisaltaa(r.quiz_nimi, [v])) ?? vartalot[0],
    });
    if (tulos.length >= (o.maara ?? 6)) break;
  }
  return tulos;
}

/** Jatkopeli tulosnäkymään: aiheen visa, joka EI sisällä painoksessa jo pelattua (lainattua) kysymystä.
 *  Näin sama kysymys ei toistu jatkovisassa ilman muutoksia visapelaajaan. Visa, josta kysymys on lainattu, kelpaa
 *  vain, jos muuta aiheen visaa ei ole (silloin tarvitaan pelaajan ?ohita-tuki, ks. raportti). */
export function jatkovisat(rivit: PankkiRivi[], vartalot: string[], painoksenKysymykset: string[]): Array<{ quiz_id: string; quiz_nimi: string; osumia: number; sisaltaaLainatun: boolean }> {
  const lainatut = new Set(painoksenKysymykset);
  const visat = new Map<string, { quiz_id: string; quiz_nimi: string; osumia: number; sisaltaaLainatun: boolean }>();
  for (const r of rivit) {
    const v = visat.get(r.quiz_id) ?? { quiz_id: r.quiz_id, quiz_nimi: r.quiz_nimi, osumia: 0, sisaltaaLainatun: false };
    if (lainatut.has(r.question_id)) v.sisaltaaLainatun = true;
    if (sisaltaa(r.kysymys, vartalot) || sisaltaa(r.selitys, vartalot)) v.osumia++;
    if (sisaltaa(r.quiz_nimi, vartalot) || (r.quiz_paikkakunnat ?? []).some((x) => sisaltaa(x, vartalot))) v.osumia += 5;
    visat.set(r.quiz_id, v);
  }
  return [...visat.values()].filter((v) => v.osumia >= 2)
    .sort((a, b) => Number(a.sisaltaaLainatun) - Number(b.sisaltaaLainatun) || b.osumia - a.osumia);
}

/** SQL, jolla pankkirivit haetaan (vain luku). $1 = vartalot ilike-hakuina ('%riihimä%'). Julkaistut tietoniekka-visat. */
export const PANKKIHAKU_SQL = `
select qq.id question_id, q.id quiz_id, coalesce(q.display_title, q.title) quiz_nimi, q.paikkakunnat quiz_paikkakunnat,
       q.tags quiz_tagit, qq.question_text kysymys, qq.explanation selitys, qq.answers vastaukset, qq.taso, qq.question_type tyyppi,
       qq.image_url kuva
from questions qq join quizzes q on q.id = qq.quiz_id
where q.platform = 'tietoniekka' and q.status = 'published'
  and (qq.question_text ilike any($1) or qq.explanation ilike any($1) or q.title ilike any($1)
       or coalesce(q.display_title,'') ilike any($1)
       or exists (select 1 from unnest(coalesce(q.paikkakunnat,'{}') || coalesce(q.tags,'{}')) t where t ilike any($1)))`;
