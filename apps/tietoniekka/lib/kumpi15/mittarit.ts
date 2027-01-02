// KUMPI? · KOLME ELÄMÄÄ — kysymystyypin näyttötiedot (Claude Design, lukittu 29.12.2026): sarjan nimi ja kuvake kysymyksen
// yllä, mittarin laji ja yksikkö. Palkki = luku, jossa enemmän on pidempi; akseli = vuosi tai sijoitus janalla.
// Muu akseli = lämpötila, leveysaste tai kalenteripäivä (JANAT).
// Tyyppi, jota ei ole taulussa, näytetään ilman mittaria (kyllä/ei, seura, syntymäpaikka, visakysymys).
import { AIHEKUVIOT } from "@/lib/aihekuviot";
import type { Mittari } from "./tyypit";

const IKONIT = {
  kiekko: AIHEKUVIOT.kiekko.ikoni,
  pallo: AIHEKUVIOT.jalkapallo.ikoni,
  mitali: AIHEKUVIOT.urheilu.ikoni,
  elokuva: AIHEKUVIOT.elokuvat.ikoni,
  tv: AIHEKUVIOT.tv.ikoni,
  nuotti: AIHEKUVIOT.musiikki.ikoni,
  viisut: AIHEKUVIOT.euroviisut.ikoni,
  tahti: AIHEKUVIOT.tahdet.ikoni,
  vaalit: AIHEKUVIOT.vaalit.ikoni,
  keksinto: AIHEKUVIOT.tiede.ikoni,
  kirja: AIHEKUVIOT.kulttuuri.ikoni,
  juhla: AIHEKUVIOT.juhlat.ikoni,
  lehti: AIHEKUVIOT.luonto.ikoni,
  lippu: "M5 21V4M5 5h13l-2.5 4 2.5 4H5",
  tassu: "M7 7.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM12 4.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM17 7.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM12 12c-3 0-5 2.5-5 5 0 1.6 1.3 2.3 2.6 1.8 1.6-.7 3.2-.7 4.8 0 1.3.5 2.6-.2 2.6-1.8 0-2.5-2-5-5-5z",
  salkku: "M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 8V5h6v3M3 13h18",
  tiima: "M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9",
  kaupunki: "M3 20h18M5 20V10l4-2v12M9 20V4h7v16M16 20v-9h3v9",
  maapallo: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18",
};
type Ikoni = keyof typeof IKONIT;

/** Näyttötiedot: sarja, kuvake, mittari ja palkin yksikkö (yksikkö, monikko), joka lisätään, jos kannan näyttöarvossa ei ole sitä. */
type Naytto = { sarja: string; ikoni: Ikoni; laji: "palkki" | "vuosi" | "sija" | "jana" | null; yks?: [string, string] };
const palkki = (sarja: string, ikoni: Ikoni, yks?: [string, string]): Naytto => ({ sarja, ikoni, laji: "palkki", yks });
const vuosi = (sarja: string, ikoni: Ikoni): Naytto => ({ sarja, ikoni, laji: "vuosi" });
const jana = (sarja: string, ikoni: Ikoni): Naytto => ({ sarja, ikoni, laji: "jana" });
const sana = (sarja: string, ikoni: Ikoni): Naytto => ({ sarja, ikoni, laji: null });

const OTTELUT: [string, string] = ["ottelu", "ottelua"], MAALIT: [string, string] = ["maali", "maalia"], SYOTOT: [string, string] = ["syöttö", "syöttöä"];
const PISTEET: [string, string] = ["piste", "pistettä"], VOITOT: [string, string] = ["voitto", "voittoa"], NOLLAT: [string, string] = ["nollapeli", "nollapeliä"];
const MESTARUUDET: [string, string] = ["mestaruus", "mestaruutta"], MITALIT: [string, string] = ["mitali", "mitalia"], KULLAT: [string, string] = ["kulta", "kultaa"];
const ASUKKAAT: [string, string] = ["as.", "as."];

const NAYTOT: Record<string, Naytto> = {
  liiga_games: palkki("Liiga", "kiekko", OTTELUT), liiga_goals: palkki("Liiga", "kiekko", MAALIT), liiga_assists: palkki("Liiga", "kiekko", SYOTOT),
  liiga_points: palkki("Liiga", "kiekko", PISTEET), liiga_gk_wins: palkki("Liiga", "kiekko", VOITOT), liiga_shutouts: palkki("Liiga", "kiekko", NOLLAT),
  liiga_seasons: palkki("Liiga", "kiekko", ["kausi", "kautta"]), liiga_clubs: palkki("Liiga", "kiekko", ["seura", "seuraa"]), liiga_debut: vuosi("Liiga", "kiekko"),
  played_for_club: sana("Liiga", "kiekko"),
  nhl_games: palkki("NHL", "kiekko", OTTELUT), nhl_goals: palkki("NHL", "kiekko", MAALIT), nhl_assists: palkki("NHL", "kiekko", SYOTOT),
  nhl_points: palkki("NHL", "kiekko", PISTEET), nhl_gk_wins: palkki("NHL", "kiekko", VOITOT), nhl_shutouts: palkki("NHL", "kiekko", NOLLAT),
  nhl_debut: vuosi("NHL", "kiekko"), nhl_draft_pick: { sarja: "NHL-varaus", ikoni: "kiekko", laji: "sija" }, has_nhl: sana("NHL", "kiekko"),
  has_stanley_cup: sana("Stanley Cup", "kiekko"), stanley_cups: palkki("Stanley Cup", "kiekko", VOITOT),
  nt_games: palkki("Leijonat", "kiekko", ["maaottelu", "maaottelua"]), nt_goals: palkki("Leijonat", "kiekko", MAALIT), nt_assists: palkki("Leijonat", "kiekko", SYOTOT), nt_points: palkki("Leijonat", "kiekko", PISTEET),
  has_wc_gold: sana("Leijonat", "kiekko"), wc_golds: palkki("Leijonat", "kiekko", KULLAT), oly_gold: sana("Leijonat", "kiekko"),
  titles: palkki("Suomen mestaruudet", "kiekko", MESTARUUDET), has_title: sana("Suomen mestaruudet", "kiekko"), first_title_year: vuosi("Suomen mestaruudet", "kiekko"), latest_title_year: vuosi("Suomen mestaruudet", "kiekko"),
  home_capacity: palkki("Kotihallit", "kiekko", ["katsoja", "katsojaa"]), is_founding_member: sana("SM-liiga", "kiekko"), liiga_since: vuosi("SM-liiga", "kiekko"), city_pop: palkki("Kotikaupungit", "kaupunki", ASUKKAAT),
  oly_golds: palkki("Olympialaiset", "mitali", KULLAT), oly_medals: palkki("Olympialaiset", "mitali", MITALIT), oly_games: palkki("Olympialaiset", "mitali", ["kerta", "kertaa"]),
  wch_golds: palkki("MM-kisat", "mitali", KULLAT), wch_medals: palkki("MM-kisat", "mitali", MITALIT),
  f1_titles: palkki("Formula 1", "lippu", MESTARUUDET), f1_wins: palkki("Formula 1", "lippu", VOITOT), f1_poles: palkki("Formula 1", "lippu", ["paalupaikka", "paalupaikkaa"]),
  koripallo_titles_m: palkki("Koripallo", "mitali", MESTARUUDET), koripallo_latest_title_m: vuosi("Koripallo", "mitali"),
  lentopallo_titles_m: palkki("Lentopallo", "mitali", MESTARUUDET), lentopallo_latest_title_m: vuosi("Lentopallo", "mitali"),
  pesapallo_titles_m: palkki("Pesäpallo", "mitali", MESTARUUDET), pesapallo_latest_title_m: vuosi("Pesäpallo", "mitali"),
  jalkapallo_titles_m: palkki("Jalkapallon SM", "pallo", MESTARUUDET), jalkapallo_latest_title_m: vuosi("Jalkapallon SM", "pallo"),
  fb_caps: palkki("Maajoukkueet", "pallo", ["maaottelu", "maaottelua"]), fb_intl_goals: palkki("Maajoukkueet", "pallo", MAALIT),
  height_cm: palkki("Pituus", "tahti", ["cm", "cm"]), birth: vuosi("Syntymävuosi", "tahti"), born_in_city: sana("Syntymäpaikka", "tahti"),
  population: palkki("Suomen kaupungit", "kaupunki", ASUKKAAT), founded_year: vuosi("Suomen kaupungit", "kaupunki"),
  region_pop: palkki("Maakunnat", "kaupunki", ASUKKAAT), region_area: palkki("Maakunnat", "kaupunki", ["km²", "km²"]),
  area_km2: palkki("Järvet", "maapallo", ["km²", "km²"]), river_length: palkki("Joet", "maapallo", ["km", "km"]), height_m: palkki("Tunturit", "lehti", ["m", "m"]),
  park_area_km2: palkki("Kansallispuistot", "lehti", ["km²", "km²"]), park_founded: vuosi("Kansallispuistot", "lehti"), park_visits: palkki("Kansallispuistot", "lehti", ["käynti", "käyntiä"]),
  lh_built: vuosi("Majakat", "maapallo"), lh_height_m: palkki("Majakat", "maapallo", ["m", "m"]),
  length_cm: palkki("Eläinten pituus", "tassu", ["cm", "cm"]), species_weight_kg: palkki("Eläinten paino", "tassu", ["kg", "kg"]), lifespan_years: palkki("Eläinten elinikä", "tassu", ["v", "v"]),
  wingspan_cm: palkki("Linnut", "tassu", ["cm", "cm"]), speed_kmh: palkki("Eläinten nopeus", "tassu", ["km/h", "km/h"]), population_fi: palkki("Suomen eläimet", "tassu"),
  country_area: palkki("Maiden pinta-ala", "maapallo", ["km²", "km²"]), country_pop: palkki("Maiden väkiluku", "maapallo", ASUKKAAT), gdp_per_capita: palkki("Maiden talous", "maapallo", ["dollari", "dollaria"]),
  life_expectancy: palkki("Elinajanodote", "maapallo", ["vuosi", "vuotta"]), country_highpoint: palkki("Maiden korkeimmat kohdat", "maapallo", ["m", "m"]), mountain_height: palkki("Vuoret", "maapallo", ["m", "m"]),
  eu_join_year: vuosi("EU", "maapallo"), nato_join_year: vuosi("Nato", "maapallo"),
  spotify_streams_fi: palkki("Spotify Suomessa", "nuotti"), spotify_streams_global: palkki("Spotify", "nuotti"), band_founded: vuosi("Yhtyeet", "nuotti"), song_year: vuosi("Kappaleet", "nuotti"),
  esc_year: vuosi("Suomen edustajat", "viisut"), esc_win_year: vuosi("Voittajat", "viisut"), esc_final_place: { sarja: "Euroviisufinaali", ikoni: "viisut", laji: "sija" },
  year: vuosi("Historia", "tiima"),
  mp_first_year: vuosi("Eduskunta", "vaalit"), mp_years: palkki("Eduskunta", "vaalit", ["vuosi", "vuotta"]), pm_days: palkki("Pääministerit", "vaalit", ["päivä", "päivää"]), pm_start: vuosi("Pääministerit", "vaalit"), pres_start: vuosi("Presidentit", "vaalit"),
  company_founded: vuosi("Yritykset", "salkku"), invention_year: vuosi("Keksinnöt", "keksinto"), book_year: vuosi("Kirjat", "kirja"),
  film_year: vuosi("Elokuvat", "elokuva"), film_oscars: palkki("Oscarit", "elokuva", ["Oscar", "Oscaria"]), film_box_usd: palkki("Lipputulot", "elokuva"), film_runtime: palkki("Elokuvat", "elokuva", ["min", "min"]),
  tv_start_year: vuosi("Tv-sarjat", "tv"), tv_seasons: palkki("Tv-sarjat", "tv", ["kausi", "kautta"]), tv_episodes: palkki("Tv-sarjat", "tv", ["jakso", "jaksoa"]),
  // Faktakysymykset (lib/kumpi15/saannot.ts FAKTAT, Heikki 2.1.2027).
  located_in: sana("Nähtävyydet ja tapahtumat", "kaupunki"), country_capital: sana("Pääkaupungit", "maapallo"), driving_side: sana("Liikenne", "maapallo"),
  book_author: sana("Kirjailijat", "kirja"), esc_win_country: sana("Voittajat", "viisut"), inventor: sana("Keksijät", "keksinto"),
  uusivuosi_utc: sana("Uusivuosi", "juhla"),
  // Vaihtelu (Heikki 2.1.2027). Kannan näyttöarvossa on yksikkö ("17 päivää", "8,6 vuotta", "400 g", "20 kg").
  war_duration_years: palkki("Sodat", "tiima"), war_start_year: vuosi("Sodat", "tiima"), reign_years: palkki("Hallitsijat", "tiima"), reign_start_year: vuosi("Hallitsijat", "tiima"), person_birth_year: vuosi("Syntymävuosi", "tahti"),
  painting_year: vuosi("Maalaukset", "kirja"), painting_height_cm: palkki("Maalaukset", "kirja", ["cm", "cm"]), book_languages: palkki("Käännökset", "kirja", ["kieli", "kieltä"]),
  element_melting_c: jana("Alkuaineet", "keksinto"), element_density: palkki("Alkuaineet", "keksinto", ["g/cm³", "g/cm³"]), element_crust_ppm: palkki("Alkuaineet", "keksinto", ["g/t", "g/t"]),
  body_diameter_km: palkki("Taivaankappaleet", "keksinto", ["km", "km"]),
  landmark_height_m: palkki("Nähtävyydet", "maapallo", ["m", "m"]), landmark_year: vuosi("Nähtävyydet", "maapallo"),
  landmark_dist_hki_km: palkki("Matka Helsingistä", "maapallo", ["km", "km"]), landmark_lat: jana("Nähtävyydet", "maapallo"),
  gestation_days: palkki("Eläinten kantoaika", "tassu", ["vrk", "vrk"]), litter_size: palkki("Eläinten poikaset", "tassu", ["poikanen", "poikasta"]),
  birth_weight_kg: palkki("Eläinten syntymäpaino", "tassu", ["kg", "kg"]), spring_arrival_doy: jana("Muuttolinnut", "tassu"), shoreline_km: palkki("Järvet", "maapallo", ["km", "km"]),
  esc_country_entries: palkki("Euroviisumaat", "viisut", ["kerta", "kertaa"]), esc_country_wins: palkki("Euroviisumaat", "viisut", VOITOT),
  film_viewers_fi: palkki("Katsojat Suomessa", "elokuva"), tv_run_years: palkki("Tv-sarjat", "tv", ["vuosi", "vuotta"]),
  fb_wc_appearances: palkki("Jalkapallon MM-kisat", "pallo", ["kerta", "kertaa"]), holiday_doy: jana("Kalenteri", "juhla"),
};

/** Akselit, joilla luku ei ole vuosi: päiden luvut ja tekstit, laskennan esitystapa ja eron yksikkö. Negatiivinen arvo
 *  (elohopea −39 °C, eteläinen leveysaste) ei sovi palkkiin, joten etäisyys näytetään akselilla. */
type Jana = { muoto: NonNullable<Mittari["muoto"]>; rajat: (pooli: number[]) => [number, number]; paat: (x: number) => string; ero: [string, string] };
const KALENTERI: Jana = { muoto: "paiva", rajat: () => [1, 365], paat: (x) => (x === 1 ? "tammi" : "joulu"), ero: ["päivä", "päivää"] };
const JANAT: Record<string, Jana> = {
  element_melting_c: {
    muoto: "luku", ero: ["aste", "astetta"], paat: (x) => `${x < 0 ? "−" : ""}${luku(Math.abs(x), 0)}°`,
    rajat: (p) => [Math.floor(Math.min(...p) / 100) * 100, Math.ceil(Math.max(...p) / 500) * 500],
  },
  landmark_lat: { muoto: "leveys", ero: ["aste", "astetta"], rajat: () => [-60, 90], paat: (x) => (x < 0 ? "etelä" : "pohjoinen") },
  spring_arrival_doy: KALENTERI,
  holiday_doy: KALENTERI,
};

/** Attribuutit, joiden kannan arvo on epoch-sekunteja: akselille vuosi. */
const EPOCH = new Set(["birth", "pm_start", "pres_start"]);
const vuodeksi = (key: string, v: number) => (EPOCH.has(key) ? new Date(v * 1000).getUTCFullYear() : Math.round(v));

/** Sarjan nimi, kun kohteen ryhmä kertoo enemmän kuin kysymystyyppi: Nostalgian ja Joulun tapahtumat. */
const TEEMAN_SARJA: Record<string, Record<string, string>> = {
  nostalgia: { year: "Nostalgia" },
  teknologia: { year: "Teknologia" },
  joulu: { year: "Joulun perinteet", song_year: "Joululaulut", film_year: "Jouluelokuvat", film_box_usd: "Jouluelokuvat" },
  "harry-potter": { film_year: "Harry Potter", film_runtime: "Harry Potter", book_year: "Harry Potter", birth: "Näyttelijät" },
};

const luku = (n: number, desimaalit: number) => {
  const [koko, des] = n.toFixed(desimaalit).split(".");
  return `${koko.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}${des ? `,${des}` : ""}`;
};

/** Kortin arvo paljastuksessa: kannan näyttöarvo ja yksikkö. Suuret väkiluvut miljoonina, jotta ne mahtuvat riville. */
function kortinArvo(key: string, naytto: Naytto, arvo: string, v: number): string {
  if (naytto.laji === "vuosi") return EPOCH.has(key) ? String(vuodeksi(key, v)) : arvo.replace(/^(julkaistu|ensiesitys) /, "");
  if (naytto.laji === "sija") return `${v}.\u00a0sija`;
  if (naytto.laji === "jana") return arvo.replace(/^-(?=\d)/, "−").replace(/ (?=\S)/g, "\u00a0");
  if (naytto.laji !== "palkki") return arvo;
  if (key === "country_pop" && v >= 1e6) return `${luku(v / 1e6, v >= 1e8 ? 0 : v >= 1e7 ? 1 : 2)}\u00a0milj.`;
  // "Ei mestaruuksia" ja "ei Oscareita": sama luku kuin toisessa kortissa, 0.
  if (!/\d/.test(arvo)) return naytto.yks ? `0\u00a0${naytto.yks[1]}` : arvo;
  const siisti = arvo.replace(/^(noin|enintään) /, "").replace(/ (kuuntelua|katsojaa)$/, "").replace(/ dollaria$/, key === "film_box_usd" ? " $" : " dollaria").replace(/ (tuotantokautta|kpl)$/, "").replace(/ (?=\S)/g, "\u00a0");
  return naytto.yks && /^[\d\u00a0,]+$/.test(siisti) ? `${siisti}\u00a0${naytto.yks[siisti === "1" ? 0 : 1]}` : siisti;
}

/** Aikajanan alku: kaikille pareille sama, kun aineisto alkaa 1800-luvulla tai myöhemmin; muuten vuosisata, joka sisältää parin. */
function vuosirajat(key: string, pooli: number[], pari: [number, number]): [number, number] {
  const vuodet = pooli.map((v) => vuodeksi(key, v));
  const pienin = Math.min(...vuodet), suurin = Math.max(...vuodet);
  const alku = pienin >= 1800 ? Math.floor(pienin / 10) * 10 : [1900, 1800, 1700, 1500, 1000, 0].find((x) => x <= Math.min(...pari)) ?? 0;
  return [alku, Math.ceil((suurin + 1) / 10) * 10];
}

/** Kysymyksen näyttötiedot. `v` = parin raaka-arvot, `pooli` = tyypin kaikki arvot teemassa (akselin rajat). */
export function mittari(key: string, teema: string, arvot: [string, string], v: [number, number] | null, pooli: () => number[]): Mittari {
  const n = NAYTOT[key];
  const sarja = TEEMAN_SARJA[teema]?.[key] ?? n?.sarja ?? null;
  const pohja = { sarja, ikoni: n ? IKONIT[n.ikoni] : null };
  if (!n?.laji || !v) return { ...pohja, laji: null, arvot, v: null, rajat: null, ero: null };
  const teksti: [string, string] = [kortinArvo(key, n, arvot[0], v[0]), kortinArvo(key, n, arvot[1], v[1])];
  if (n.laji === "palkki") {
    const suurin = Math.max(...v), osuus = suurin ? (Math.abs(v[0] - v[1]) / suurin) * 100 : 0;
    return { ...pohja, laji: "palkki", arvot: teksti, v, rajat: null, ero: osuus < 1 ? "Ero alle 1 %" : `Ero ${Math.round(osuus)} %` };
  }
  if (n.laji === "sija") {
    const loppu = Math.max(...pooli());
    const d = Math.abs(v[0] - v[1]);
    return { ...pohja, laji: "akseli", arvot: teksti, v, rajat: { alku: 1, loppu, alkuTeksti: "1.", loppuTeksti: `${loppu}.` }, ero: `Ero ${d} ${d === 1 ? "sija" : "sijaa"}` };
  }
  if (n.laji === "jana") {
    const j = JANAT[key], [alku, loppu] = j.rajat(pooli());
    const d = Math.round(Math.abs(v[0] - v[1]));
    return { ...pohja, laji: "akseli", muoto: j.muoto, arvot: teksti, v, rajat: { alku, loppu, alkuTeksti: j.paat(alku), loppuTeksti: j.paat(loppu) }, ero: d ? `Ero ${luku(d, 0)} ${j.ero[d === 1 ? 0 : 1]}` : "Ero alle aste" };
  }
  const vv: [number, number] = [vuodeksi(key, v[0]), vuodeksi(key, v[1])];
  const [alku, loppu] = vuosirajat(key, pooli(), vv);
  const d = Math.abs(vv[0] - vv[1]);
  return { ...pohja, laji: "akseli", arvot: teksti, v: vv, rajat: { alku, loppu, alkuTeksti: String(alku), loppuTeksti: String(loppu) }, ero: d ? `Ero ${d} ${d === 1 ? "vuosi" : "vuotta"}` : "Ero alle vuosi" };
}
