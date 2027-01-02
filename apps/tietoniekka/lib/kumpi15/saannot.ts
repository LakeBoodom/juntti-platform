// KUMPI? · KOLME ELÄMÄÄ — kuka saa kohdata kenet (Heikki 2.1.2027, "Kumpi? sisältösäännöt"). Parisääntö on teemassa
// (lib/kumpi/teemat.ts parisaanto), aikarajat, nollaparit, faktakysymykset ja osa-aiheet täällä. Kannan min_gap ja max_gap
// pysyvät ennallaan, koska vanha Päivän Kumpi? lukee niitä: nämä rajat tulevat niiden lisäksi.
// Puhdas moduuli: generaattori ja laatuportti käyttävät samoja sääntöjä.

import type { Teema } from "@/lib/kumpi/teemat";
import type { KDef, KEnt, KumpiData } from "./tyypit";

/* ─── Parisääntö ───────────────────────────────────────────────────── */

const PARI = "pari:";
const KOTIMAA = ["suomi", "suomalainen", "kotimainen"];
const kotimainen = (e: KEnt) => e.tags.some((t) => KOTIMAA.includes(t));
export const pariryhmat = (e: KEnt) => e.tags.filter((t) => t.startsWith(PARI));

/** Kohde voi olla kysymyksessä ylipäätään: ryhmäsäännössä tunniste vaaditaan. */
export const saantoKelpaa = (teema: Teema, key: string, e: KEnt) => teema.parisaanto?.[key] !== "ryhma" || pariryhmat(e).length > 0;

/** Saman nimen hallitsijat ("Aleksanteri I" ja "Aleksanteri II"): järjestysnumero kertoo, kumpi oli ensin. */
const ilmanNumeroa = (nimi: string) => nimi.replace(/\s+[IVX]+$/, "");
const JARJESTYS = new Set(["reign_start_year", "person_birth_year"]);
/** "Ensimmäinen maailmansota" ja "Toinen puunilaissota": nimen alku vihjaa järjestyksestä. */
const alkaa = (e: KEnt, sana: string) => e.nimi.startsWith(sana);
const jarjestysluku = (a: KEnt, b: KEnt) => (alkaa(a, "Ensimmäinen") && alkaa(b, "Toinen")) || (alkaa(a, "Toinen") && alkaa(b, "Ensimmäinen"));
const numeroPaljastaa = (key: string, a: KEnt, b: KEnt) => (key === "war_start_year" && jarjestysluku(a, b)) || JARJESTYS.has(key) && ilmanNumeroa(a.nimi) === ilmanNumeroa(b.nimi);

export function pariSopii(teema: Teema, key: string, a: KEnt, b: KEnt): boolean {
  if (numeroPaljastaa(key, a, b)) return false;
  const s = teema.parisaanto?.[key] ?? "vapaa";
  if (s === "ryhma") return pariryhmat(a).some((t) => b.tags.includes(t));
  if (s === "kotimaa") return kotimainen(a) === kotimainen(b);
  return true;
}

/* ─── Aikaraja ja nollaparit ───────────────────────────────────────── */

/** Suurin ero vuosina: pidempi väli tekee vastauksesta itsestäänselvän. Teeman oma raja: Teema.maxErot. */
const MAX_ERO: Record<string, number> = {
  war_start_year: 100, reign_start_year: 80, person_birth_year: 60, book_year: 60, painting_year: 100, invention_year: 60, company_founded: 50,
  film_year: 30, tv_start_year: 25, band_founded: 20, esc_year: 30, esc_win_year: 30, landmark_year: 300,
};
export const aikarajaPitaa = (teema: Teema, key: string, va: number, vb: number) =>
  Math.abs(va - vb) <= (teema.maxErot?.[key] ?? MAX_ERO[key] ?? Infinity);

const EI_NOLLAA = new Set(["film_oscars", "oly_golds", "oly_medals", "wch_golds", "wch_medals", "f1_titles", "f1_wins", "stanley_cups", "esc_country_wins"]);
export const nollapari = (key: string, va: number, vb: number) => EI_NOLLAA.has(key) && (va === 0 || vb === 0);

/* ─── Faktakysymykset ──────────────────────────────────────────────── */

/** Kysymys, jossa oikealla kohteella on tieto x ja väärällä jokin muu tunnettu tieto. `kaupunki` = suhde kaupunkiin
 *  (born_in, located_in), `teksti` = fact_attributes.text_value. Lause ja taivutukset tulevat kannasta. */
const FAKTAT: Record<string, "kaupunki" | "teksti"> = {
  born_in_city: "kaupunki", located_in: "kaupunki",
  country_capital: "teksti", driving_side: "teksti", book_author: "teksti", esc_win_country: "teksti", inventor: "teksti",
};
export const onFakta = (key: string) => key in FAKTAT;

/** Kohteen tieto: kaupungin id tai tekstiarvo. null = ei tiedossa, eikä kohde silloin kelpaa edes vääräksi vastaukseksi. */
export function faktanArvo(key: string, e: KEnt): string | null {
  if (key === "born_in_city") return e.syntyma?.tarkka && e.syntyma.kaupunki ? e.syntyma.kaupunki : null;
  if (key === "located_in") return e.sijainti ?? null;
  return e.t[key] ?? null;
}

const faktanNimi = (data: KumpiData, key: string, x: string) => (FAKTAT[key] === "kaupunki" ? data.kaupunkiNimet?.[x] ?? null : x);
const faktanMuoto = (data: KumpiData, def: KDef, x: string) => (FAKTAT[def.key] === "kaupunki" ? data.kaupunkiInessiivit[x] : def.taivutukset?.[x]) ?? null;

/** Kysymyslause arvolle x, tai null, jos lauseen vaatimaa taivutusta ei ole kannassa. */
export function faktanLause(data: KumpiData, def: KDef, x: string): string | null {
  const nimi = faktanNimi(data, def.key, x), muoto = faktanMuoto(data, def, x);
  if (!nimi || (/\{x_(inessive|taivutettu)\}/.test(def.kysymys) && !muoto)) return null;
  return def.kysymys.replaceAll("{x_inessive}", muoto ?? "").replaceAll("{x_taivutettu}", muoto ?? "").replaceAll("{x}", nimi);
}

const isoAlku = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Korttien arvorivit: molempien oma tieto. Kaupunki paikallissijassa, jos kummankin muoto on kannassa, muuten nimi. */
export function faktanRivit(data: KumpiData, def: KDef, a: KEnt, b: KEnt): [string, string] {
  const arvot = [a, b].map((e) => faktanArvo(def.key, e)!);
  if (FAKTAT[def.key] === "teksti") return [a, b].map((e) => isoAlku(e.d[def.key] ?? e.t[def.key])) as [string, string];
  const muodot = arvot.map((x) => data.kaupunkiInessiivit[x]);
  if (muodot.every(Boolean)) return muodot.map((m) => (def.key === "born_in_city" ? `Syntynyt ${m}` : m)) as [string, string];
  return arvot.map((x) => data.kaupunkiNimet?.[x] ?? "") as [string, string];
}

/** Paljastaako kohteen nimi tiedon ("AC Oulu" ja Oulu, "Turun linna" ja Turussa)? Verrataan sanojen neljää ensimmäistä kirjainta. */
function paljastaa(nimi: string, muodot: Array<string | null>): boolean {
  const n = nimi.toLowerCase();
  return muodot.some((m) => m?.toLowerCase().split(/[\s\-–]+/).some((w) => w.length >= 4 && n.includes(w.slice(0, 4))));
}

/** Nimivuoto parissa: kysytty tieto kummankaan nimessä, tai väärän vaihtoehdon oma tieto sen nimessä (Lahden mäkikisat ei voi olla Turussa). */
export function faktaVuotaa(data: KumpiData, def: KDef, x: string, oikea: KEnt, vaara: KEnt): boolean {
  const muodot = (arvo: string) => [faktanNimi(data, def.key, arvo), faktanMuoto(data, def, arvo)];
  return paljastaa(oikea.nimi, muodot(x)) || paljastaa(vaara.nimi, [...muodot(x), ...muodot(faktanArvo(def.key, vaara)!)]);
}

/** Vaihtoehdot ovat samaa lajia, ja henkilöt myös samaa alaa (muusikko muusikon kanssa). Muilla ala on kokoelman nimi. */
export const samaaAlaa = (a: KEnt, b: KEnt) => a.kind === b.kind && (a.kind !== "person" || (a.ala ?? null) === (b.ala ?? null));

/* ─── Osa-aiheet ───────────────────────────────────────────────────── */

const osat = (o: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(o).flatMap(([osa, attrs]) => attrs.split(" ").map((a) => [a, osa])));

/** Aiheen osa-aihe kysymystyypeittäin, enintään viisi. Jokaisesta peliin valitusta tulee vähintään kaksi kysymystä.
 *  Jääkiekossa puuttuva tyyppi on "pelaajat". Aihe, jota ei ole täällä (Yleisvisa, seurat, Harry Potter), on ilman rakennetta. */
const OSA_AIHEET: Record<string, { muut?: string; attrs: Record<string, string> }> = {
  jaakiekko: { muut: "pelaajat", attrs: osat({
    seurat: "titles has_title first_title_year latest_title_year home_capacity is_founding_member liiga_since city_pop",
    "Leijonat ja NHL": "nhl_games nhl_goals nhl_assists nhl_points nhl_gk_wins nhl_shutouts nhl_debut nhl_draft_pick has_nhl has_stanley_cup stanley_cups nt_games nt_goals nt_assists nt_points has_wc_gold wc_golds oly_gold",
  }) },
  jalkapallo: { attrs: osat({ pelaajat: "fb_caps fb_intl_goals", seurat: "jalkapallo_titles_m jalkapallo_latest_title_m", maat: "fb_wc_appearances" }) },
  urheilu: { muut: "seurat", attrs: osat({ mitalistit: "oly_golds oly_medals oly_games wch_golds wch_medals", F1: "f1_titles f1_wins f1_poles" }) },
  elokuvat: { attrs: osat({ vuodet: "film_year", katsojat: "film_viewers_fi", Oscarit: "film_oscars", lipputulot: "film_box_usd" }) },
  tv: { attrs: osat({ vuodet: "tv_start_year", kesto: "tv_run_years", jaksot: "tv_episodes", kaudet: "tv_seasons" }) },
  musiikki: { attrs: osat({ yhtyeet: "band_founded", kappaleet: "spotify_streams_fi spotify_streams_global song_year", euroviisut: "esc_year esc_win_year esc_final_place" }) },
  euroviisut: { attrs: osat({ voittajat: "esc_win_year esc_win_country", "Suomen edustajat": "esc_year esc_final_place", maat: "esc_country_entries esc_country_wins" }) },
  "tunnetut-henkilot": { attrs: osat({ iät: "birth", syntymäpaikat: "born_in_city" }) },
  nostalgia: { attrs: osat({ sarjat: "tv_start_year tv_run_years tv_episodes", elokuvat: "film_year film_viewers_fi", euroviisut: "esc_year", "tuotteet ja arki": "year" }) },
  historia: { attrs: osat({ tapahtumat: "year", hallitsijat: "reign_years reign_start_year person_birth_year", sodat: "war_duration_years war_start_year" }) },
  vaalit: { attrs: osat({ kansanedustajat: "mp_first_year mp_years", pääministerit: "pm_days pm_start", presidentit: "pres_start" }) },
  tiede: { attrs: osat({ keksinnöt: "invention_year inventor", alkuaineet: "element_melting_c element_density element_crust_ppm", avaruus: "body_diameter_km", teknologia: "company_founded year" }) },
  kulttuuri: { attrs: osat({ kirjat: "book_year book_languages book_author", maalaukset: "painting_year painting_height_cm", henkilöt: "person_birth_year" }) },
  kaupungit: { attrs: osat({ kaupungit: "population founded_year", maakunnat: "region_pop region_area", ihmiset: "born_in_city", "nähtävyydet ja tapahtumat": "located_in" }) },
  matkakohteet: { muut: "maat", attrs: osat({ nähtävyydet: "landmark_height_m landmark_year landmark_dist_hki_km landmark_lat", vuoret: "mountain_height", vesistöt: "area_km2 river_length" }) },
  luonto: { muut: "eläimet", attrs: osat({ linnut: "wingspan_cm spring_arrival_doy", vesistöt: "area_km2 river_length shoreline_km", tunturit: "height_m", kansallispuistot: "park_area_km2 park_founded park_visits" }) },
  juhlat: { attrs: osat({ kalenteri: "holiday_doy", "laulut ja elokuvat": "song_year film_year film_box_usd", perinteet: "year uusivuosi_utc" }) },
};
export const OSIA_ENINTAAN = 5;
export const OSASTA_VAHINTAAN = 2;
/** null = aiheella ei ole osa-aiheita, tai käsin tehty kysymys, jota ei lasketa osa-aiheisiin. */
export function osaAihe(aihe: string, attr: string): string | null {
  const o = OSA_AIHEET[aihe];
  return !o || attr === "visa" ? null : o.attrs[attr] ?? o.muut ?? null;
}
