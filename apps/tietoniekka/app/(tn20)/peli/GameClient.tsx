"use client";
import { lisaaPelirivi } from "@/lib/seuranta";
import { kirjaaPelimuotoPeli, type PelimuotoPeli } from "@/lib/pelimuotoPelit";
import { kirjaaPelattuTanaan } from "@/components/tn20/etusivu5/PelattuTanaan";
import { henkiloKuva } from "@/lib/henkilokuvat";
// TIETONIEKKA 2.0 — PELINÄKYMÄ 2026 PROD (design_handoff_peli_2026_prod +
// design_handoff_kuvavisa_2026_prod, toteutettu 28.–29.8.2026). Korvasi pelikuoren
// 2A "Jaettu lava" + Tuloskortti A:n kokonaan (Heikki 28.8.: "korvaa samaan tapaan
// nyt haarassa olevan preview-version").
//
// Yksi komponentti, kaksi kysymystyyppiä (teksti / kuva — tyyppi per kysymys,
// joten sekamuotoinen Mega toimii samalla rungolla). Vaiheet: aloitus → peli →
// tulos. Heikin päätökset 28.8.2026:
//  1a pistelasku ennallaan: 100 p + putkibonus 50 p/porras (quiz_plays samalla asteikolla)
//  2a Oljenkorsi poistaa 2 väärää, aidosti disabled. Määrä lib/oljenkorret.ts (tavallinen visa
//     19.12.2026: 10 kys. → 3, 5 kys. → 2; muut pelimuodot 1 per 10 kysymystä, min 1)
//  3a haastelinkki = visan oma osoite (kuvavisoissa pelattu kuvasarja mukana),
//     tila aina "valmis" — ei erillistä linkkipalvelua
//  4a Learn-osiot pois tulosnäkymästä (SSR-aiheopas jää sivun alle, piilossa pelin ajan)
//  5a Liekkikortti, konfetti ja HUD:n asetusnappi pois
//  6b "Valitse uusi visa" → /kokoelmat
//  7a tausta = kokoelma-/visakuva designin tummennuksella, kategoriaväri kokoelman mukaan
// Säilyy: quiz_plays-tallennus + shared-merkintä, päivän putki (mikä tahansa visa,
// 28.8.), Päivän visan pelattu-merkintä, kaupunkileima, tn_played_quizzes.
// Tekninen ohitus (kuva ei lataudu): ei pisteitä, ei putken katkaisua, ei väärä
// vastaus; ensin yritetään korvata kysymys varakysymyksellä (spare), sitten ohitus.
// KORTTISÄÄNTÖ: kysymys- ja aloitusotsikot sovitetaan JS:llä (fitHeading) —
// staattinen Archivo, suomen sanoja ei katkaista.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { IkaMerkki } from "@/components/tn20/IkaMerkki";
import { getSupabase, SITE_SLUG } from "../../../lib/supabase";
import { PAIVAN_VISA_KEY, localDateKey } from "../../../components/tn20/PaivanVisaCard";
import { paivanVisaAvain, type PaivanVisaTulos } from "../../../lib/paivanVisa";
import { helsinginPaiva } from "../../../lib/aika";
import { ViikkoSinetti, KuvatIkoni } from "../../../components/tn20/Viikkosinetti";
import { lueViikkoTulos, tallennaViikkoTulos, type ViikkoInfo, type ViikkoTulos } from "../../../lib/viikkovisa";
import type { KollaasiKuva } from "../../../lib/kuvavisat2026";
import { igAvaus, igValmis } from "../../../lib/igMittaus";
import "../peli2026.css";
import { lyhennettyNimi, tulosjakoteksti, vastahaasteteksti, visanTuloslause } from "@/lib/korttinimi";
import { oljenkorretMuutPelimuodot } from "@/lib/oljenkorret";
import type { Jakokanava } from "@/components/tn20/jako/useJako";
import Kausipelit from "@/components/tn20/kausipelit/Kausipelit";
import type { Joulupelit } from "@/lib/joulupelit";
import HaasteJatko, { henkilonPelit, type HaasteJatkoTiedot } from "@/components/tn20/henkilohaaste/HaasteJatko";
import TulosNakyma, { type TulosSeuraava } from "@/components/tn20/tulos/TulosNakyma";
import SeuraavaksiRivi from "@/components/tn20/seuraavaksi/SeuraavaksiRivi";
import type { Seuraavat, Suositukset } from "@/lib/seuraavaksi/tyypit";
import Alku3 from "@/components/tn20/visa3/Alku";
import type { VisanJako } from "@/components/tn20/tulos/JaaVisa";
import Tulos3 from "@/components/tn20/visa3/Tulos";
import type { Visa3 } from "@/lib/visa3/tyypit";
import TulosNakyma12 from "@/components/tn20/tulos/TulosNakyma12";
import { kirjaa12, kulutaSiirto, type SkMittaus12 } from "@/lib/seuraavaksi/siirto";
import { merkitseVisaPelatuksi } from "@/lib/pelatutPelit";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import PeliAloitus from "@/components/tn20/pelikehys/PeliAloitus";
import type { OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import PeliTulos from "@/components/tn20/pelikehys/PeliTulos";
import { haasterivi, type KaverinTulos } from "@/lib/kaveri";
import type { Pelimuoto } from "@/lib/pelimuodot";
import { krediittiPelissa } from "@/lib/lahdesivu";
import { PeliAlue, PeliEteneminen, PeliMedia, PeliKysymys, Vaihtoehdot, Vaihtoehto, PeliPalaute, PeliTyokalut, PisteTila, usePalauteNakyviin, type Askel, type VaihtoehtoTila } from "@/components/tn20/peli15/Peli15";
import { kirjaaAloitus } from "@/lib/pelimittaus";

const BASE_POINTS = 100;
const STREAK_BONUS = 50;
const KEYS = ["A", "B", "C", "D"];

export type GameQuestion = {
  /** Kysymyksen id (questions.id / kuvavisas.id): Facebookin kysymyskortti &k=<id> (vaihe E). */
  id?: string;
  /** Äänikysymys: ei kysymyskorttiin. */
  audio?: boolean;
  question: string;
  options: string[];
  correct: string;
  fact: string | null;
  /** kuvakysymys: kuvan osoite (kuvavisas.image_url / Megan kuvarivi) */
  image?: string;
  /** Megan lähdevisan konteksti (Heikki 4.8.2026) */
  context?: string;
  /** K6: kuvan lähdemerkintä (kuvavisas.source_credit). Tyhjä → rivi jää pois. */
  credit?: string | null;
  /** Viikkovisa: levyn sävy kysymyskohtaisesti, koska kuvat tulevat kaikista
      kortistoista. Ilman tätä käytetään visan tason quiz.plate-arvoa. */
  plate?: "vaalea" | "tumma";
};

/** Kumpi?-kortti toiseksi: ensimmäinen kortti on aina saman aiheen visa (tulosnäkymä näyttää kaksi). */
const kumpiToiseksi = (visat: TulosSeuraava[], kumpi: GameQuiz["kumpi"]): TulosSeuraava[] =>
  kumpi ? [...visat.slice(0, 1), { ...kumpi, tyyppi: "peli" as const }, ...visat.slice(1)] : visat;

export type GameRelated = {
  id: string; title: string; meta: string; href?: string; /** Lasten visan ikäryhmä → ikämerkki */ ika?: string | null;
  /** Tulosnäkymän "Seuraava visa" -kortti (vaihe B): kuva, kohdepiste ja kokoelman nimi. */
  kuva?: string | null; kuvaPos?: string; kokoelma?: string;
};

export type GameQuiz = {
  /** Visasivu 3 (Heikki 25.12.2026): 1. kysymys heti vastattavana ja jaettu lohko aloituksen ja tuloksen alla. null = muu peli. */
  visa3?: Visa3 | null;
  id: string;
  title: string;
  teaser: string | null;
  collectionLabel: string;
  genreLabel: string | null;
  hubHref: string;
  bgImg: string;
  topicImg?: string | null;
  /** Kysymysnäkymän kuva, kun se on eri kuin bgImg: visan oma kuva tai henkilön oma kuva, null = ei kuvaa
      (Heikki 16.12.2026: Synttärivisassa näkyi Tunnetut henkilöt -kollaasi, ABBA-visassa musiikin yleiskuva). undefined = bgImg. */
  mediaKuva?: string | null;
  mediaKuvaPos?: string;
  /** Jakoikkunan pikkukuva, kun se on eri kuin heron tai taustan kuva (viikkovisalla ei ole kumpaakaan). */
  jakoKuva?: string | null;
  /** Saman kuvan pienemmät versiot (lib/kuvaVariantit.ts), jottei puhelin lataa täysikokoista kuvaa. */
  mediaSrcSet?: string | null;
  accent: string;
  isSankari: boolean;
  citySlug?: string | null;
  /** "kuva" = kuvavisa (laskurit "N kuvaa", suositusten meta "N kuvaa") */
  kind?: "teksti" | "kuva";
  /** K6: kuvalevyn sävy. "vaalea" grafiikalle (lippu, vaakuna, maalaus),
      "tumma" valokuvalle — sama laatikko ja contain molemmissa. */
  plate?: "vaalea" | "tumma";
  /** Haastelinkin polku (origin lisätään selaimessa). */
  challengePath: string;
  /** Jaa visa ilman tulosta: kuvavisan lyhyt osoite ilman kuvien tunnuksia (oletus challengePath). */
  suoraPolku?: string;
  /** Aihekohtaiset tulostasot heikoimmasta parhaaseen, rajat 0/40/60/80/100 %
      (quizzes.fanitasot). Instagram-kierros 4: "Visa kertoo, mille tasolle yllät". */
  fanitasot?: string[] | null;
  /** Uusi aloitusnäkymä (CD kierros 4–5). null = vanha .tng-start-näkymä. */
  hero?: {
    image: string | null;
    focalX: number;
    focalY: number;
    side: "left" | "right";
    alt: string | null;
    kind: "henkilo" | "kuva" | "ei-kuvaa";
    /** Wikimedia-kuville 330w + 1280w, jottei mobiili lataa 340 kt:n kuvaa */
    srcSet?: string | null;
    /** Varaosoite jos iso thumb puuttuu — ettei hero jää ilman kuvaa */
    srcSmall?: string | null;
    /** Henkilövisan ammatti kannasta (esim. "Jääkiekkoilija") */
    roleLabel?: string | null;
    /** Mobiilin kuvatila (lib/herotila.ts): cover = 3b-rajaus, fit-blur = varamalli 4. */
    mode?: "cover" | "fit-blur";
    /** Grafiikka (kuvavisan liput, vaakunat, maalaukset): kokonaisena myös vaakanäkymässä. */
    sovitus?: "contain";
  } | null;
  /** Erä B6: henkilövisan henkilösivu — aloitusnäkymän yläotsikko ja tulosnäkymän "Lue lisää …" -linkki. */
  henkilo?: { href: string; nimi: string; rooli: string | null } | null;
  /** Henkilöhaasteen pilotti (12.12.2026): tulosnäkymän jatko henkilön muihin peleihin. */
  henkilohaaste?: HaasteJatkoTiedot | null;
  /** Tulosnäkymän tekstilinkki visapakettiin (jouluvisat → joulun visapaketti, 1.11.2026). */
  paketti?: { href: string; teksti: string } | null;
  /** Kaupunkisivut (7.11.2026): saman paikkakunnan visat ("Lisää Mikkelistä", enintään 3) ja linkki kaupunkisivulle. */
  paikka?: { otsikko: string; visat: GameRelated[]; kaikki: { href: string; teksti: string } | null } | null;
  /** "Pelaa seuraavaksi" -pilotti (9.11.2026, kaikki urheilu): kolme paikkaa ehdokkaineen. null = pilotin ulkopuolella,
   *  jolloin aloitus- ja tulosnäkymä ovat ennallaan (paikka + related). */
  seuraavaksi?: Seuraavat | null;
  /** Saman aiheen Kumpi? (Heikki 12.12.2026, lib/kumpi/visanKumpi.ts): tulosnäkymän 2. kortti pilotin ulkopuolisissa visoissa. */
  kumpi?: { id: string; title: string; href: string; kuva: string | null; ala: string } | null;
  /** Aikuisten jouluvisat: kolmen joulupelin rivi tulosnäkymään (lib/joulupelit.ts), vain kauden aikana. */
  joulupelit?: Joulupelit | null;
  /** Suositukset 1.2 (Heikki 15.12.2026): pilottikokoelmien tulosnäkymä 1.2 (pääsuositus + täsmäsuositukset). null = ennallaan. */
  suositukset?: Suositukset | null;
  /** K2: "Pelaa uudelleen" lataa sivun uudelleen uuden arvonnan vuoksi (kuvavisat). */
  reloadOnRestart?: boolean;
  /** K2: ohita aloitusnäkymä (?aloita=1 uudelleenlatauksen jälkeen). */
  autoStart?: boolean;
  /** Henkilösivun visanosto (brief 11.12.2026): ensimmäiseen kysymykseen henkilösivulla valittu vaihtoehto (indeksi
   *  options-taulukossa). Peli alkaa valinnan paljastuksesta, ja pelaaja jatkaa toisesta kysymyksestä. */
  alkuValinta?: number | null;
  /** K3: pelatun kuvasarjan id:t — lyhyen haastetunnuksen luontiin. */
  kuvaIdt?: string[];
  /** K3: kortiston URL-slug ja variaatio haasteriville. */
  kuvavisaSlug?: string;
  taso?: string | null;
  maanosa?: string | null;
  /** K3: haastajan tulos, kun sivulle tultiin /h/<koodi>-linkistä. */
  haaste?: {
    oikein: number; kysymyksia: number; pisteet: number;
  };
  /** Viikkovisa (kierros 4, 18.9.2026): palvelimella lasketut viikkotiedot +
      aloitusnäkymän kollaasi. Kun annettu, peli on yhden yrityksen viikkovisa:
      oma aloitusnäkymä (10A Sinetti), tulos lukitaan selaimeen eikä "Pelaa
      uudelleen" -nappia ole. Haastelinkki (/h/) EI saa tätä kenttää. */
  viikko?: ViikkoInfo & { kollaasi: KollaasiKuva[] };
  /** Pelikerran tilastointi pelimuoto_pelit-tauluun, kun visalla ei ole quizzes-riviä (Aikamatka 7.12.2026). */
  tilasto?: { pelimuoto: PelimuotoPeli; avain: string; taso?: string | null };
  /** Jakoteksti nimen mukaan: "Viikkovisa 38 · Kuvat 12/15". */
  jakoNimi?: string;
  /** Varakysymykset teknistä ohitusta varten (kuvavisat) */
  spare?: GameQuestion[];
  /** Oljenkorsien määrä (lib/oljenkorret.ts oljenkorsiMaara). Puuttuu → muiden pelimuotojen sääntö. */
  oljenkorret?: number;
  questions: GameQuestion[];
  related: GameRelated[];
  /** "Visassa mukana" (8.10.2026): henkilösivut, jotka celebrity_related_quizzes liittää visaan. */
  mukana?: Array<{ name: string; href: string; image_url: string | null }>;
  /** Pelikehys K1/K2/K4 (TOTEUTUSBRIEF §4, 20.10.2026) — vain Megavisat; tavallinen visa ei kuulu kehykseen.
      Aloitus ja tulos tulevat kehyksestä, pelinäkymä (K3) on tämän komponentin oma. */
  kehys?: {
    peli: string;
    koti: { href: string; nimi: string };
    lause: string;
    alarivi: string;
    /** Näin pelaat: kolme korttia auki (jaettu NainPelaat, Heikki 22.11.2026). */
    nainPelaat: [OhjeKortti, OhjeKortti, OhjeKortti];
    seuraavat: Pelimuoto[];
    /** Aloitusnapin teksti (oletus "Aloita mega"). Aikamatka 7.12.2026: "Aloita". */
    aloita?: string;
    /** Tuloksen ensisijainen jatko (oletus "Pelaa uusi megavisa" → related[0]). Aikamatka: seuraava vuosi. */
    jatko?: { teksti: string; href: string } | null;
    /** Muut pelin omat linkit jatkon perään (Aikamatka 8.12.2026: edellinen vuosi ja vuosikymmen). */
    lisaJatkot?: Array<{ teksti: string; href: string }>;
    /** Pelin oma sisältö tulosnäkymässä omien linkkien jälkeen, ennen muita pelimuotoja (Aikamatka: "Vuosi 1994 lyhyesti"). */
    tulosJalki?: ReactNode;
  };
};

/** "Visassa mukana": oikeat <a href> -linkit henkilösivuille (SSR-renderöity aloitusnäkymä). */
/** Haastevertailun lause: "Yksi oikea enemmän", "Kolme oikeaa vähemmän", "Yhtä monta oikein" (A10, 26.10.2026). */
const LUVUT = ["", "Yksi", "Kaksi", "Kolme", "Neljä", "Viisi", "Kuusi", "Seitsemän", "Kahdeksan", "Yhdeksän", "Kymmenen"];
function erotusLause(ero: number): string {
  if (ero === 0) return "Yhtä monta oikein";
  const n = Math.abs(ero);
  return `${LUVUT[n] ?? n} ${n === 1 ? "oikea" : "oikeaa"} ${ero > 0 ? "enemmän" : "vähemmän"}`;
}

/* C6 (brief 15.11.2026): henkilövisan näkyvä linkki henkilösivulle aloitusnäkymässä. Hakukoneesta tullut ei
   huomannut pientä tunnistetta. Koko rivi on yksi linkki; pelin aikana ei näy (vain aloitus- ja tulosnäkymä). */
const henkiloRiviTeksti = (h: NonNullable<GameQuiz["henkilo"]>) => [h.nimi, h.rooli, "Henkilösivu"].filter(Boolean).join(" · ");

function HenkiloRivi({ h }: { h: NonNullable<GameQuiz["henkilo"]> }) {
  return (
    <a className="tng-henkilorivi" href={h.href}>
      <b>{h.nimi}</b>
      {h.rooli ? <> · {h.rooli}</> : null} · <span>Henkilösivu <span aria-hidden="true">→</span></span>
    </a>
  );
}

function VisassaMukana({ hlot }: { hlot?: GameQuiz["mukana"] }) {
  if (!hlot?.length) return null;
  return (
    <nav className="tng-mukana" aria-label="Visassa mukana">
      <span className="tng-mukana-t">Visassa mukana</span>
      <ul>
        {hlot.map((h) => (
          <li key={h.href}>
            <a href={h.href}>
              <span className="tng-mukana-kuva" aria-hidden>
                {henkiloKuva(h.image_url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={henkiloKuva(h.image_url)!} alt="" loading="lazy" decoding="async" width={60} height={60} />
                ) : (
                  h.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)
                )}
              </span>
              {h.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type Hist = "ok" | "bad" | "skipped";

function localDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* K3: site_id haastetunnusta varten. Oma pieni haku eikä lib/queries.ts:n
   getSiteId, jotta selainnippuun ei vedetä koko kyselymoduulia. */
let _siteId: string | null = null;
async function haeSiteId(sb: NonNullable<ReturnType<typeof getSupabase>>): Promise<string | null> {
  if (_siteId) return _siteId;
  const { data } = await sb.from("sites").select("id").eq("slug", SITE_SLUG).maybeSingle();
  _siteId = (data as { id: string } | null)?.id ?? null;
  return _siteId;
}

/** Sama putkilogiikka kuin tuotannon pelissä (tn_paivan_visa_putki). */
function updateDailyStreak(): number {
  try {
    const KEY = "tn_paivan_visa_putki";
    const today = localDate(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yd = localDate(yesterday);
    const raw = window.localStorage.getItem(KEY);
    let count = 1;
    if (raw) {
      const prev = JSON.parse(raw) as { count: number; last: string };
      if (prev.last === today) return prev.count;
      count = prev.last === yd ? prev.count + 1 : 1;
    }
    window.localStorage.setItem(KEY, JSON.stringify({ count, last: today }));
    const BEST = "tn_paivan_visa_putki_paras";
    const prevBest = Number(window.localStorage.getItem(BEST) ?? "0") || 0;
    if (count > prevBest) window.localStorage.setItem(BEST, String(count));
    return count;
  } catch {
    return 0;
  }
}

/** SUOMEN KAUPUNGIT -matkapassi (28.8.2026): leima ansaitaan PELAAMALLA. */
function stampCity(cityId: string): void {
  try {
    const KEY = "tn_kaupunkileimat";
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as string[]) : [];
    const set = new Set(Array.isArray(arr) ? arr : []);
    if (!set.has(cityId)) {
      set.add(cityId);
      window.localStorage.setItem(KEY, JSON.stringify([...set]));
    }
  } catch { /* best-effort */ }
}

function getOrCreateSessionId(): string {
  try {
    let id = window.localStorage.getItem("tn_session_id");
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem("tn_session_id", id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

/* Tulostasot. UI-tekstit 26.10.2026 (A1–A3): kaverin kieltä, ei todistuksen; kuvauslauseet pois (haaste ja
   vastausten katsominen ovat omina nappeinaan). Viikkovisassa yksi yhteinen rivi: milloin kannattaa palata. */
const TIERS = [
  { min: 100, title: "Täydet pisteet!", body: "" },
  { min: 80, title: "Melkein täydet!", body: "" },
  { min: 60, title: "Hyvin meni!", body: "" },
  { min: 40, title: "Ei hassumpi", body: "" },
  { min: 0, title: "Tämä oli kinkkinen", body: "" },
];
const TIERS_VIIKKO = TIERS.map((t) => ({ ...t, body: "Uusi visa maanantaina." }));

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(f, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mix = (hex: string, a: number) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; };
const lift = (hex: string) => { const up = (v: number) => Math.round(v + (255 - v) * 0.42); const [r, g, b] = hexToRgb(hex); return `rgb(${up(r)},${up(g)},${up(b)})`; };

/** KORTTISÄÄNTÖ: pienennä otsikkoa kunnes pisin sana mahtuu elementtiin.
    Mittaa canvasilla (nopea, ei reflow-silmukkaa).

    Siirtymä (font-size 180 ms, lisätty 14.9.2026 pelinäkymän 1a:ta varten) pakottaa
    mittaamaan transition pois päältä: kesken animaation getComputedStyle palauttaa
    välivaiheen koon, jolloin sovitus laskettiin väärästä lähtöarvosta ja pitkä
    kysymys jäi leikkautumaan lukituksessa. Siksi: transition pois → lue CSS:n
    lopullinen koko → laske sovitus → palauta lähtökoko ilman siirtymää → kytke
    siirtymä takaisin → aseta kohdekoko, jolloin animaatio kulkee oikein. */
function fitHeading(el: HTMLElement | null, animate = false) {
  if (!el) return;
  const startSize = parseFloat(getComputedStyle(el).fontSize);
  const prevTransition = el.style.transition;
  el.style.transition = "none";
  el.style.fontSize = "";
  el.style.maxWidth = "";
  const cs = getComputedStyle(el);
  let size = parseFloat(cs.fontSize);
  const min = 14;
  const words = (el.textContent ?? "").split(/\s+/).filter(Boolean);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let target: number | null = null;
  if (el.clientWidth && words.length > 0 && ctx) {
    const ls = parseFloat(cs.letterSpacing) || 0;
    const baseSize = size;
    /* Kysymysotsikko on 12.11.2026 alkaen normaalilla kirjoitusasulla: mitataan sanat siinä muodossa kuin ne näkyvät. */
    const isot = cs.textTransform === "uppercase";
    const widthAt = (s: number) => {
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${s}px ${cs.fontFamily}`;
      return Math.max(...words.map((w) => ctx.measureText(isot ? w.toUpperCase() : w).width + ls * (s / baseSize) * w.length));
    };
    /* KORTTISÄÄNTÖ-korjaus 19.9.2026: otsikon max-width on ch-yksiköissä (esim.
       27ch), joten se skaalautuu fontin mukana — 28-merkkinen sana ("VARA-
       PRESIDENTTIEHDOKKAAKSEEN", Kamala Harris -visa) ei mahtunut siihen
       MILLÄÄN koolla ja vuoti 98 px yli. Sovitus tehdään siksi PALSTAN
       leveyttä vasten (ei riipu fontista), ja jos pisin sana on otsikon omaa
       ch-rajaa leveämpi, raja puretaan tältä otsikolta. */
    const parent = el.parentElement;
    const pcs = parent ? getComputedStyle(parent) : null;
    const avail = parent && pcs
      ? parent.clientWidth - parseFloat(pcs.paddingLeft || "0") - parseFloat(pcs.paddingRight || "0")
      : el.clientWidth;
    let guard = 0;
    while (size > min && widthAt(size) > avail * 0.97 && guard++ < 40) size = Math.floor(size * 0.95);
    el.style.fontSize = `${size}px`;
    if (widthAt(size) > el.clientWidth * 0.97) el.style.maxWidth = "none";
    if (guard > 0) target = size;
  }
  if (animate && Number.isFinite(startSize)) {
    el.style.fontSize = `${startSize}px`;
    void el.offsetWidth; // pakota reflow, jotta lähtökoko on animaation alku
    el.style.transition = prevTransition;
    el.style.fontSize = target != null ? `${target}px` : "";
    return;
  }
  el.style.fontSize = target != null ? `${target}px` : "";
  void el.offsetWidth;
  el.style.transition = prevTransition;
}


export default function GameClient({ quiz }: { quiz: GameQuiz }) {
  const isKuva = quiz.kind === "kuva";
  const [questions, setQuestions] = useState<GameQuestion[]>(quiz.questions);
  const spare = useRef<GameQuestion[]>([...(quiz.spare ?? [])]);
  const total = questions.length;

  /* K2 (UX-korjaus 17.9.2026): kuvavisan kierros arvotaan palvelimella joka
     pyynnöllä, joten "Pelaa uudelleen" ei voi olla pelkkä client-tilan nollaus —
     se antaisi saman kymmenikön uudelleen. Kun quiz.reloadOnRestart on tosi,
     restart lataa sivun uudelleen ja aloitusvaihe ohitetaan (?aloita=1), jotta
     pelaaja päätyy suoraan peliin kuten ennenkin. Haastelinkissä (?ids=) sarja on
     tarkoituksella lukittu, eikä palvelin aseta tätä lippua. */
  const [phase, setPhase] = useState<"start" | "play" | "end">(quiz.autoStart ? "play" : "start");
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [right, setRight] = useState(0);
  const [hist, setHist] = useState<Hist[]>([]);
  const [picks, setPicks] = useState<Array<number | null>>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const oljenkorsiTotal = quiz.oljenkorret ?? oljenkorretMuutPelimuodot(total);
  const [lifeLeft, setLifeLeft] = useState(oljenkorsiTotal);
  const [review, setReview] = useState<number | null>(null);
  /* Suositukset 1.2: vastausten tarkistuksen virhesuodatin (pilottien tulosnäkymä). */
  const [vainVaarat, setVainVaarat] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [imgs, setImgs] = useState<Record<string, "loading" | "ready" | "error">>({});
  const [bust, setBust] = useState<Record<number, number>>({});
  /* 1.5: tunnistuskuvan kuvasuhde latauksen jälkeen (vaaka- ja pystykuva oikeassa suhteessa). */
  const [suhteet, setSuhteet] = useState<Record<string, number>>({});
  const [origin, setOrigin] = useState("https://tietoniekka.fi");
  /* K3: tulosnäkymässä luotu lyhyt haastetunnus (/h/abc123). null = ei vielä
     luotu tai luonti ei onnistunut → jaossa käytetään pitkää ?ids=-osoitetta,
     joten jakaminen ei koskaan hajoa kannan takia. */
  const [haasteKoodi, setHaasteKoodi] = useState<string | null>(null);
  /* Viikkovisa: tämän viikon tulos selaimesta. null = ei pelattu.
     viikkoTarkistettu estää Aloita-napin välähdyksen ennen tarkistusta. */
  const vk = quiz.viikko ?? null;
  const [viikkoTulos, setViikkoTulos] = useState<ViikkoTulos | null>(null);
  const [viikkoTarkistettu, setViikkoTarkistettu] = useState(!vk);

  const rootRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const ryhmaRef = useRef<HTMLDivElement>(null);
  const qhRef = useRef<HTMLHeadingElement>(null);
  const startH1Ref = useRef<HTMLHeadingElement>(null);
  const dlgRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const zoomOpenerRef = useRef<HTMLElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const recorded = useRef(false);
  const playIdRef = useRef<string | null>(null);

  const done = phase === "end";
  const q = questions[Math.min(qi, total - 1)];
  const imgKey = (i: number) => { const qq = questions[i]; return qq?.image ? qq.image + (bust[i] ? `?r=${bust[i]}` : "") : null; };
  const imgState = (i: number) => { const k = imgKey(i); return k ? (imgs[k] ?? "loading") : null; };
  const answersLocked = !!(q?.image && imgState(qi) !== "ready" && !locked);
  const maxScore = total * BASE_POINTS + ((total * (total - 1)) / 2) * STREAK_BONUS;

  /* ── kategoriaväri → CSS-muuttujat (design: --tnAcc, --tnAccBorder, --tnAccWash, --tnAccText) ── */
  const accent = quiz.accent || "#E8A320";
  const accentVars = {
    "--tnAcc": accent,
    "--tnAccBorder": mix(accent, 0.5),
    "--tnAccWash": mix(accent, 0.16),
    "--tnAccText": lift(accent),
  } as React.CSSProperties;

  useEffect(() => {
    try { setOrigin(window.location.origin); } catch { /* no-op */ }
    igAvaus(quiz.id); // Instagram-mittaus (?lahde=ig), lib/igMittaus.ts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Viikkovisa, yksi yritys: jos tämän viikon tulos on jo selaimessa,
     palautetaan vastaukset tarkastelua varten ja Aloita vaihtuu omaan
     tulokseen. Avain tulee palvelimelta (vk.avain), joten maanantaina
     tallennettu tulos ei enää täsmää ja lukitus purkautuu itsestään.
     Valinnat on tallennettu TEKSTEINÄ: vaihtoehtojen järjestys arvotaan joka
     latauksella, joten indeksi haetaan uudelleen tämän latauksen järjestyksestä. */
  useEffect(() => {
    if (!vk) return;
    const t = lueViikkoTulos(vk.avain);
    if (t) {
      setViikkoTulos(t);
      setRight(t.oikein);
      setScore(t.pisteet);
      setHist(quiz.questions.map((_, i) => (t.tila[i] ?? undefined) as Hist));
      setPicks(quiz.questions.map((qq, i) => {
        const v = t.valinnat[i];
        const idx = v == null ? -1 : qq.options.indexOf(v);
        return idx >= 0 ? idx : null;
      }));
      /* ?tarkastele=1 (promo ja kortti): avaa vastaukset suoraan. */
      try {
        if (new URLSearchParams(window.location.search).get("tarkastele") === "1") setReview(0);
      } catch { /* no-op */ }
    }
    setViikkoTarkistettu(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Päivän visa, "Katso vastaukset" etusivun kortista (?paivan_visa=1&vastaukset=1): tämän päivän tallennettu tulos
     palautetaan tulosnäkymään ja vastausten tarkastelu avataan. Ei uutta pelikirjausta (recorded). */
  useEffect(() => {
    if (!quiz.isSankari || !quiz.id) return;
    try {
      if (new URLSearchParams(window.location.search).get("vastaukset") !== "1") return;
      const t = JSON.parse(window.localStorage.getItem(paivanVisaAvain(helsinginPaiva().iso)) ?? "null") as PaivanVisaTulos | null;
      if (!t || t.quizId !== quiz.id) return;
      const loyda = (qq: GameQuestion) => t.vastaukset.find((v) => (qq.id && v.id === qq.id) || v.k === qq.question);
      recorded.current = true;
      setRight(t.oikein);
      setScore(t.pisteet);
      setHist(quiz.questions.map((qq) => (loyda(qq)?.h ?? undefined) as Hist));
      setPicks(quiz.questions.map((qq) => {
        const v = loyda(qq)?.v;
        const idx = v == null ? -1 : qq.options.indexOf(v);
        return idx >= 0 ? idx : null;
      }));
      setPhase("end");
      setReview(0);
    } catch { /* no-op */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Henkilösivun visanosto: valinta lukitaan heti, joten pelaaja näkee, menikö oikein. ?valinta= poistetaan osoitteesta,
     ettei uudelleenlataus tai jaettu osoite toista valintaa. */
  const alkuValintaTehty = useRef(false);
  useEffect(() => {
    const v = quiz.alkuValinta;
    if (alkuValintaTehty.current || v == null || !quiz.autoStart || !questions[0] || v < 0 || v >= questions[0].options.length) return;
    alkuValintaTehty.current = true;
    lock(v);
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete("valinta");
      window.history.replaceState(window.history.state, "", u.toString());
    } catch { /* no-op */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Suositukset 1.2: kertakäyttöinen siirtymä tulosnäkymän suosituksesta (lib/seuraavaksi/siirto.ts). Luetaan ja poistetaan
     heti, joten päivitys, paluu tai tuplanapautus ei kirjaa vastausta tai aloitusta uudelleen. Pääkortin vastaus lukitaan
     pelin normaalilla vastauskäsittelyllä (vaihtoehto haetaan tekstinä, joten järjestys saa poiketa); kysymys 1 on jo
     siirretty pakan alkuun (?k=, page.tsx), joten se ei toistu loppupakassa ja kierroksen pituus säilyy. Lähdepaikka,
     valintasääntö ja näkymäversio säilyvät pelin loppuun (aloitus = 1. vastaus, toinen = 2. vastaus, valmis). */
  const skRef = useRef<SkMittaus12 | null>(null);
  const skVastauksia = useRef(0);
  const siirtoLuettu = useRef(false);
  useEffect(() => {
    if (siirtoLuettu.current) return;
    siirtoLuettu.current = true;
    const q0 = questions[0];
    const s = kulutaSiirto({ quizId: quiz.id || null, kysymys1: q0?.id ?? null, vaihtoehdot: q0?.options ?? [] });
    if (!s) return;
    skRef.current = s.mittaus;
    if (s.vastausIndeksi != null && quiz.autoStart && !alkuValintaTehty.current) {
      alkuValintaTehty.current = true;
      lock(s.vastausIndeksi);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* SEO-aiheopas (SSR, pelin alla) piilotetaan pelin ajaksi ja tulosnäkymässä */
  useEffect(() => {
    document.body.classList.toggle("tn-game-playing", phase !== "start");
    return () => document.body.classList.remove("tn-game-playing");
  }, [phase]);

  /* Uusi hero näyttää ristiinnostot vaakarivinä heron alalaidassa (Heikki
     19.9.2026: "se korvaa tämän vertikaalin listanäkymän"). Palvelimen
     renderöimä murupolku + linkkilista JÄÄVÄT HTML:ään — ne ovat sivun
     crawlattavat sisäiset linkit (SEO_STRATEGIA §13.6) — mutta piilotetaan
     katsojalta, koska samat linkit näkyvät jo heron rivillä. */
  useEffect(() => {
    document.body.classList.toggle("tn-hero-start", quiz.hero != null);
    return () => document.body.classList.remove("tn-hero-start");
  }, [quiz.hero]);

  /* ── KORTTISÄÄNTÖ: aloitusotsikon sovitus (pelinäkymän kysymys sovitetaan PeliKysymyksessä, 1.5) ── */
  useLayoutEffect(() => {
    fitHeading(startH1Ref.current);
  }, [phase]);
  useEffect(() => {
    const onR = () => fitHeading(startH1Ref.current);
    window.addEventListener("resize", onR);
    return () => window.removeEventListener("resize", onR);
  }, []);

  /* ── Fokus lukituksen jälkeen (CD kierros 5, arvo 6) ──
     Fokus siirtyy "Seuraava"-nappiin 120 ms viiveellä (palautteen tuloanimaation
     alku ehtii ohi), joten koko peli toimii näppäimistöllä ilman hiirtä. */
  useEffect(() => {
    if (!locked || phase !== "play") return;
    const id = window.setTimeout(() => {
      try { nextBtnRef.current?.focus({ preventScroll: true }); } catch { /* no-op */ }
    }, 120);
    return () => window.clearTimeout(id);
  }, [locked, phase, qi]);

  /* 1.5: vastauksen jälkeen mobiilissa oma valinta ja oikea vastaus jäävät tarttuvan palautteen yläpuolelle. */
  usePalauteNakyviin(locked && phase === "play", ryhmaRef, qi);

  /* 1.5: seuraavassa kysymyksessä fokus palaa otsikkoon (näppäimistö ja ruudunlukija). */
  const edellinenQi = useRef(qi);
  useEffect(() => {
    if (phase !== "play" || edellinenQi.current === qi) return;
    edellinenQi.current = qi;
    try { qhRef.current?.focus({ preventScroll: true }); } catch { /* no-op */ }
  }, [qi, phase]);

  /* ── Dialogien fokus + inert-tausta ── */
  useEffect(() => {
    const page = pageRef.current;
    const open = review != null || zoom;
    if (page) {
      if (open) { page.setAttribute("inert", ""); page.setAttribute("aria-hidden", "true"); }
      else { page.removeAttribute("inert"); page.removeAttribute("aria-hidden"); }
    }
    if (zoom && zoomRef.current) zoomRef.current.focus({ preventScroll: true });
    else if (review != null && dlgRef.current) dlgRef.current.focus({ preventScroll: true });
  }, [review, zoom]);
  useEffect(() => {
    if (review == null && openerRef.current) { try { openerRef.current.focus({ preventScroll: true }); } catch { /* no-op */ } openerRef.current = null; }
  }, [review]);
  useEffect(() => {
    if (!zoom && zoomOpenerRef.current) { try { zoomOpenerRef.current.focus({ preventScroll: true }); } catch { /* no-op */ } zoomOpenerRef.current = null; }
  }, [zoom]);

  /* ── Kuvan lataustila: välimuistista tullut kuva ei laukaise load-tapahtumaa ── */
  useEffect(() => {
    const el = imgRef.current;
    const k = imgKey(qi);
    if (!el || !k) return;
    if (el.complete && el.naturalWidth > 0) setImgs((m) => (m[k] === "ready" ? m : { ...m, [k]: "ready" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qi, bust, phase, questions]);

  const hetiVastattu = useRef(false);
  useEffect(() => { if (phase === "start") hetiVastattu.current = false; }, [phase]);
  const preloadNext = useCallback((i: number) => {
    const nxt = questions[i + 1];
    if (!nxt?.image) return;
    const im = new Image();
    im.decoding = "async";
    im.src = nxt.image;
  }, [questions]);

  async function recordPlay(finalScore: number) {
    if (recorded.current) return;
    /* Kuvavisoilla ei ole quizzes-riviä → pelikerta pelimuoto_pelit-tauluun (avain = kortisto, taso = variaatio
       tai viikkoavain). */
    if (!quiz.id) {
      if (quiz.tilasto) {
        recorded.current = true;
        void kirjaaPelimuotoPeli({ ...quiz.tilasto, oikein: right, yhteensa: total, pisteet: finalScore });
        return;
      }
      if (!isKuva || !quiz.kuvavisaSlug) return;
      recorded.current = true;
      void kirjaaPelimuotoPeli({ pelimuoto: "kuvavisa", avain: quiz.kuvavisaSlug, taso: [quiz.taso, quiz.maanosa].filter(Boolean).join("/") || null, oikein: right, yhteensa: total, pisteet: finalScore });
      return;
    }
    recorded.current = true;
    igValmis(quiz.id);
    kirjaaPelattuTanaan(quiz.id); // etusivun "n/3 pelattu tänään"
    try {
      const sb = getSupabase();
      if (!sb) return;
      const playId = crypto.randomUUID();
      const error = await lisaaPelirivi(sb, "quiz_plays", {
        id: playId, quiz_id: quiz.id, platform: "tietoniekka", score: finalScore, total: maxScore, oikein: right, kysymyksia: total,
        session_id: getOrCreateSessionId(), shared: false,
      });
      if (!error) playIdRef.current = playId;
    } catch { /* best-effort */ }
  }
  /* K3: lyhyt haastetunnus luodaan vasta tulosnäkymässä ja vain kertaalleen.
     Näin kantaan ei synny riviä jokaisesta pelistä jota ei koskaan jaeta.
     Jos RPC epäonnistuu, haasteKoodi jää nulliksi ja jaossa käytetään pitkää
     ?ids=-osoitetta — jakaminen ei ole koskaan kiinni kannasta. */
  const haasteLuotu = useRef(false);
  async function luoHaaste(oikeinYhteensa: number, pisteet: number) {
    if (haasteLuotu.current) return;
    const idt = quiz.kuvaIdt ?? [];
    if (!isKuva || !quiz.kuvavisaSlug || idt.length === 0) return;
    haasteLuotu.current = true;
    try {
      const sb = getSupabase();
      if (!sb) return;
      const siteId = await haeSiteId(sb);
      if (!siteId) return;
      /* packages/db/types.ts ei tunne kuvavisa_haaste_luo-funktiota (generoitu
         tiedosto on jäljessä), joten rpc-kutsu tehdään tyypittämättömän
         asiakkaan kautta. Kunnes types.ts generoidaan omana passinaan.
         Kutsu on metodikutsu: irrotettuna funktiona `this` katoaa ja
         Supabase-asiakas kaatuu (ks. lib/kuvavisat2026.ts). */
      const sbAny = sb as unknown as { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> };
      const { data, error } = await sbAny.rpc("kuvavisa_haaste_luo", {
        p_site_id: siteId,
        p_kuvavisa: quiz.kuvavisaSlug,
        p_kuva_idt: idt,
        p_kysymyksia: total,
        p_oikein: oikeinYhteensa,
        p_pisteet: pisteet,
        p_taso: quiz.taso ?? null,
        p_maanosa: quiz.maanosa ?? null,
      });
      if (!error && typeof data === "string") setHaasteKoodi(data);
    } catch { /* best-effort: pitkä osoite jää käyttöön */ }
  }

  /* Vaihe C: jakokanava kirjataan samalla päivityksellä (quiz_plays.share_channel, viimeisin kanava riittää).
     Funktion kautta, koska selain ei saa päivittää quiz_plays-taulua suoraan. types.ts ei tunne funktiota. */
  async function markShared(kanava: Jakokanava) {
    try {
      const sb = getSupabase();
      if (!sb || !playIdRef.current) return;
      const sbAny = sb as unknown as { rpc: (fn: string, args: Record<string, unknown>) => Promise<unknown> };
      await sbAny.rpc("merkitse_jaetuksi", { p_id: playIdRef.current, p_kanava: kanava });
    } catch { /* no-op */ }
  }

  function finish(finalScore: number, histNyt: Hist[] = hist, picksNyt: Array<number | null> = picks) {
    setPhase("end");
    setReview(null);
    try { window.scrollTo(0, 0); } catch { /* no-op */ }
    try {
      if (quiz.id) {
        /* tn_played_quizzes yhteisellä apurilla (Suositukset 1.2): pelattu-tapahtuma päivittää avoimet suositukset ja
           estetyssä tallennuksessa tieto säilyy tämän istunnon muistissa. Peli lisätään historiaan ennen tulosnäkymää. */
        merkitseVisaPelatuksi(quiz.id);
        /* Erä B4: henkilösivun pelihylly näyttää viimeisimmän tuloksen ("Sait 4/5 · <fanitaso>"). */
        const TK = "tn_quiz_results";
        const tulokset = JSON.parse(window.localStorage.getItem(TK) ?? "{}") as Record<string, { right: number; total: number }>;
        tulokset[quiz.id] = { right, total };
        window.localStorage.setItem(TK, JSON.stringify(tulokset));
      }
    } catch { /* no-op */ }
    void recordPlay(finalScore);
    if (skRef.current) { kirjaa12("valmis", skRef.current, quiz.id); skRef.current = null; }
    /* K3: haastetunnus tulosnäkymää varten. right ja finalScore ovat tässä
       ajan tasalla, koska finish kutsutaan vasta seuraavassa klikkauksessa. */
    void luoHaaste(right, finalScore);
    /* Viikkovisa: lukitus syntyy vasta läpipelatusta visasta (kesken jäänyt
       yritys alkaa alusta). Ensimmäinen valmis tulos jää voimaan viikon loppuun. */
    if (vk && !viikkoTulos) {
      const t: ViikkoTulos = {
        avain: vk.avain,
        oikein: right,
        kysymyksia: total,
        pisteet: finalScore,
        tila: questions.map((_, i) => histNyt[i] ?? null),
        valinnat: questions.map((qq, i) => { const pi = picksNyt[i]; return pi == null ? null : qq.options[pi] ?? null; }),
      };
      tallennaViikkoTulos(t);
      setViikkoTulos(t);
    }
    /* Putki jatkuu millä tahansa pelillä — myös viikkovisalla (linjaus 4.5). */
    updateDailyStreak();
    if (quiz.isSankari) {
      try {
        window.localStorage.setItem(PAIVAN_VISA_KEY, localDateKey());
        /* Etusivun Päivän visa -kortin pelattu-tila (tulos) ja "Katso vastaukset" (?vastaukset=1). */
        if (quiz.id) {
          const t: PaivanVisaTulos = {
            quizId: quiz.id, oikein: right, yhteensa: total, pisteet: finalScore,
            vastaukset: questions.map((qq, i) => ({
              id: qq.id ?? null, k: qq.question, v: picksNyt[i] != null ? qq.options[picksNyt[i] as number] ?? null : null, h: histNyt[i] ?? null,
            })),
          };
          window.localStorage.setItem(paivanVisaAvain(helsinginPaiva().iso), JSON.stringify(t));
        }
      } catch { /* no-op */ }
    }
    if (quiz.citySlug) stampCity(quiz.citySlug);
  }

  /** Visasivu 3: vastaus aloitusnäkymässä aloittaa pelin samalla lukituksella kuin pelin aikana. */
  function aloitaVastauksella(i: number) {
    if (phase !== "start" || hetiVastattu.current) return;
    hetiVastattu.current = true; // kaksi napautusta ennen uutta piirtoa: vain ensimmäinen lasketaan
    startGame();
    lock(i, true);
  }
  /** Yhtenäinen pelimittaus: aloitus ja viimeisin vastattu kysymys (0 = Aloita-nappi ennen vastausta). */
  function mittaa(kysymys: number) {
    kirjaaAloitus(
      quiz.id ? "tietovisa" : quiz.tilasto?.pelimuoto ?? "kuvavisa",
      quiz.id ?? quiz.tilasto?.avain ?? quiz.kuvavisaSlug ?? null,
      { kysymys, kysymyksia: total },
    );
  }
  function aloitaNapista() {
    if (startGame()) mittaa(0);
  }
  function lock(i: number, aloitus = false) {
    if ((phase !== "play" && !aloitus) || locked || removed.includes(i) || answersLocked || !q) return;
    const ok = q.options[i] === q.correct;
    const ns = ok ? streak + 1 : 0;
    const gained = ok ? BASE_POINTS + (ns > 1 ? (ns - 1) * STREAK_BONUS : 0) : 0;
    setSel(i);
    setLocked(true);
    mittaa(qi + 1);
    if (skRef.current) {
      skVastauksia.current += 1;
      if (skVastauksia.current === 1) kirjaa12("aloitus", skRef.current, quiz.id);
      else if (skVastauksia.current === 2) kirjaa12("toinen", skRef.current, quiz.id);
    }
    setHist((h) => { const n = h.slice(); n[qi] = ok ? "ok" : "bad"; return n; });
    setPicks((p) => { const n = p.slice(); n[qi] = i; return n; });
    setStreak(ns);
    if (ok) { setRight((r) => r + 1); setScore((s) => s + gained); }
  }
  function pick(i: number) {
    if (locked || removed.includes(i) || answersLocked) return;
    setSel(i);
  }
  function next() {
    setQi((n) => n + 1);
    setSel(null);
    setLocked(false);
    setRemoved([]);
    preloadNext(qi + 1);
    try { window.scrollTo({ top: 0 }); } catch { /* no-op */ }
  }
  function advance() {
    if (!locked) return;
    if (qi >= total - 1) finish(score);
    else next();
  }
  function useLife() {
    if (lifeLeft <= 0 || locked || removed.length > 0 || answersLocked || !q) return;
    const wrong = q.options.map((o, i) => (o === q.correct ? -1 : i)).filter((i) => i >= 0);
    if (wrong.length < 2) return;
    const gone = [...wrong].sort(() => Math.random() - 0.5).slice(0, 2);
    setRemoved(gone);
    setLifeLeft((l) => l - 1);
    if (sel != null && gone.includes(sel)) setSel(null);
  }
  /* Tekninen ohitus: ensin korvaava kysymys (spare), sitten ohitus. */
  function skipTechnical() {
    const alt = spare.current.shift();
    if (alt) {
      setQuestions((qs) => { const n = qs.slice(); n[qi] = alt; return n; });
      setSel(null); setLocked(false); setRemoved([]);
      return;
    }
    const h = hist.slice(); h[qi] = "skipped";
    const p = picks.slice(); p[qi] = null;
    setHist(h); setPicks(p); setSel(null); setLocked(false); setRemoved([]);
    if (qi >= total - 1) finish(score, h, p);
    else { setQi(qi + 1); preloadNext(qi + 1); }
  }
  function retryImg() { setBust((b) => ({ ...b, [qi]: (b[qi] ?? 0) + 1 })); }
  function startGame(): boolean {
    /* Viikkovisa pelattu tällä viikolla → ei uutta yritystä. */
    if (vk && (viikkoTulos || !viikkoTarkistettu)) return false;
    setPhase("play");
    preloadNext(-1);
    try { window.scrollTo(0, 0); } catch { /* no-op */ }
    return true;
  }
  function restart() {
    if (quiz.reloadOnRestart) {
      try {
        const u = new URL(window.location.href);
        u.searchParams.set("aloita", "1");
        window.location.replace(u.toString());
        return;
      } catch {
        /* URL-parsinta epäonnistui → jatka client-nollauksella (sama sarja, mutta peli toimii) */
      }
    }
    setPhase("play"); setQi(0); setSel(null); setLocked(false); setScore(0); setStreak(0); setRight(0);
    setHist([]); setPicks([]); setRemoved([]); setLifeLeft(oljenkorsiTotal); setReview(null);
    recorded.current = false; playIdRef.current = null;
    try { window.scrollTo(0, 0); } catch { /* no-op */ }
  }

  /* ── Näppäimistö (design): A–D / 1–4 lukitsevat, nuolet valitsevat, Enter/väli
        lukitsee tai siirtyy; fokus kontrollissa → näppäin kuuluu sille ── */
  useEffect(() => {
    function ctx() {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return { typing: false, control: false };
      const tag = el.tagName.toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
      const control = typing || tag === "button" || tag === "a" || tag === "summary" || el.getAttribute("role") === "button" || el.hasAttribute("tabindex");
      return { typing, control };
    }
    function nextEnabled(from: number | null, dir: number, n: number) {
      let i = from == null ? (dir > 0 ? 0 : n - 1) : (from + dir + n) % n;
      for (let g = 0; g < n; g++) { if (!removed.includes(i)) return i; i = (i + dir + n) % n; }
      return null;
    }
    function onKey(e: KeyboardEvent) {
      const c = ctx();
      if (zoom) { if (e.key === "Escape") { e.preventDefault(); setZoom(false); } return; }
      /* 1.5: pohjassa pidetty näppäin ei saa vastata seuraavaan kysymykseen eikä ohittaa palautetta. */
      if (e.repeat && phase === "play") return;
      /* Viikkovisan pelatussa aloitusnäkymässä tarkastelu avautuu start-vaiheessa,
         joten dialogin näppäimet käsitellään ennen aloitusnäkymän Enteriä. */
      if (phase === "start" && quiz.visa3) {
        /* Pitkä sivu: välilyönti vierittää eikä aloita. A–D ja 1–4 vastaavat, kun fokus ei ole missään säätimessä. */
        const i = c.control || e.repeat || e.metaKey || e.ctrlKey || e.altKey ? -1 : Math.max(KEYS.indexOf(e.key.toUpperCase()), "1234".indexOf(e.key));
        if (i >= 0 && i < (questions[0]?.options.length ?? 0) && window.scrollY < 200) { e.preventDefault(); aloitaVastauksella(i); }
        return;
      }
      if (phase === "start" && review == null) { if ((e.key === "Enter" || e.key === " ") && !c.control) { e.preventDefault(); aloitaNapista(); } return; }
      if (review != null) {
        if (e.key === "Escape") { e.preventDefault(); setReview(null); }
        else if (!c.typing && e.key === "ArrowRight") { e.preventDefault(); setReview(Math.min(total - 1, review + 1)); }
        else if (!c.typing && e.key === "ArrowLeft") { e.preventDefault(); setReview(Math.max(0, review - 1)); }
        return;
      }
      if (phase !== "play" || !q) return;
      const n = q.options.length;
      const k = (e.key || "").toUpperCase();
      if (!locked && !c.typing) {
        const li = KEYS.indexOf(k);
        const ni = "1234".indexOf(k);
        const idx = li >= 0 ? li : ni;
        if (idx >= 0 && idx < n) { if (!removed.includes(idx)) { e.preventDefault(); lock(idx); } return; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const i = nextEnabled(sel, e.key === "ArrowDown" ? 1 : -1, n);
          if (i != null) pick(i);
          return;
        }
      }
      if (e.key === "Enter" || e.key === " ") {
        if (c.control) return;
        e.preventDefault();
        if (locked) advance(); else if (sel != null) lock(sel);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ── Haaste ja jaot (3a: linkki = visan oma osoite, aina valmis) ── */
  /* K3: /h/abc123 kun tunnus on luotu, muuten pitkä ?ids=-osoite. */
  /* SEO-erä A2: jaettu tulos → /visa/<slug>?tulos=8-10, jolloin jakokuvassa näkyy pistemäärä ja
     "Voitatko kaverisi?". Canonical pysyy /visa/<slug>:nä. */
  /* Megavisa (23.10.2026): sama tulos linkkiin (&tulos=), jotta Facebookin og-kuvaus kertoo tuloksen. */
  const tulosParam = total <= 0 ? ""
    : quiz.challengePath.startsWith("/visa/") || quiz.challengePath.startsWith("/aikamatka/") ? `?tulos=${right}-${total}`
    : quiz.challengePath.startsWith("/peli?mega=") ? `&tulos=${right}-${total}` : "";
  const challengeUrl = haasteKoodi ? `${origin}/h/${haasteKoodi}` : `${origin}${quiz.challengePath}${tulosParam}`;
  /* Jakotekstit v4 (6.11.2026): "{korttinimi}: sain 7/10 oikein. Kokeile itse:" (kuvavisa "tunnistin 7/10"), vastahaaste
     "Minä 7/10, sinä 6/10. Uusi kierros?". Nimi = quizzes.korttinimi ?? lyhennetty title (page.tsx → jakoNimi);
     viikkovisalla "Viikkovisa 38 · Kuvat". */
  const jakoNimi = quiz.jakoNimi ?? lyhennettyNimi(quiz.title);
  const linkReady = !!quiz.challengePath;
  const jakoUrl = linkReady ? challengeUrl : null;
  const category = quiz.collectionLabel;
  const sk = quiz.seuraavaksi ?? null;
  const countLabel = `${total} ${isKuva ? "kuvaa" : "kysymystä"}`;
  const hero = quiz.hero ?? null;
  const mode = phase === "start" ? (hero ? "hero" : "aloitus") : done ? "valmis" : "peli";
  /* Otsikon koko tulee visan NIMEN PITUUDESTA, ei kategoriasta (CD kierros 4):
     ≤18 → 78 px · 19–32 → 72 px · 33–44 → 56 px · 45+ → 46 px. */
  const nameLen = quiz.title.length;
  const heroLen = nameLen <= 18 ? "xs" : nameLen <= 32 ? "s" : nameLen <= 44 ? "m" : "l";
  /* Pisimmän sanan merkkimäärä → CSS:n --tng-lw, jolla otsikon koko rajataan niin, että pisinkin sana
     mahtuu palstaan (KORTTISÄÄNTÖ, peli2026.css). */
  const heroLw = Math.max(...quiz.title.split(/[\s\u2013\u2014-]+/).map((w) => w.length), 1);
  /* hero_alt voi sisältää kuvalähteen ("Kuva: …"). Se jää alt-tekstiin, mutta näkyviin sitä ei nosteta:
     tekijä ja lisenssi ovat sivulla /kuvien-lahteet (kuvalähdebrief 17.11.2026). */

  /* Wikimedia ei generoi thumbia alkuperäistä leveämmäksi: jos 1280 px puuttuu,
     hero jäisi tyhjäksi. Pudotaan silloin kerran kannan 330 px:n kuvaan. */
  const heroImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    if (!hero?.srcSmall || el.dataset.fallback === "1") return;
    el.dataset.fallback = "1";
    el.removeAttribute("srcset");
    el.removeAttribute("sizes");
    el.src = hero.srcSmall;
  };

  /* ── Tulosnäkymän arvot ── */
  const skipped = hist.filter((v) => v === "skipped").length;
  const scored = Math.max(1, total - skipped);
  const pct = Math.round((right / scored) * 100);
  const tasot = vk ? TIERS_VIIKKO : TIERS;
  const tier = tasot.find((t) => pct >= t.min) ?? tasot[tasot.length - 1];
  /* Fanitaso (quizzes.fanitasot) ja yleinen tasonimi poistettu tulosnäkymästä 12.11.2026 (Heikki: käyttäjäpalaute,
     päätetty designerin kanssa). Tason leipäteksti (tier.body) jää. */
  /* Haastetun polku (Jakotekstit v4 §5, vaihe 3): "Kaverisi sai 7/10." ylimpänä ja rivi siitä, mitä tehdään. */
  const kaveri: KaverinTulos | null = quiz.haaste ? {
    otsikko: `Kaverisi sai ${quiz.haaste.oikein}/${quiz.haaste.kysymyksia}.`,
    rivi: haasterivi(isKuva ? "Tunnista samat kuvat" : "Vastaa samoihin kysymyksiin", quiz.haaste.oikein === quiz.haaste.kysymyksia),
    luku: `${quiz.haaste.oikein}/${quiz.haaste.kysymyksia}`, lyhyt: `${quiz.haaste.oikein}/${quiz.haaste.kysymyksia}`,
    arvo: quiz.haaste.oikein,
  } : null;
  const shareText = quiz.haaste && done
    ? vastahaasteteksti(`${right}/${total}`, `${quiz.haaste.oikein}/${quiz.haaste.kysymyksia}`)
    : tulosjakoteksti(jakoNimi, isKuva ? `tunnistin ${right}/${total}` : `sain ${right}/${total} oikein`);

  /* Jako kaikissa tulosnäkymissä (JaaPainike): oletuksena nimi ja linkki, tulos vasta kytkimestä. */
  const visanJako: VisanJako = {
    nimi: jakoNimi,
    kuva: quiz.jakoKuva ?? quiz.hero?.image ?? (quiz.bgImg || null),
    tuloslause: visanTuloslause(right, total, isKuva),
    url: linkReady ? `${origin}${quiz.suoraPolku ?? quiz.challengePath}` : null,
    tulosUrl: jakoUrl,
    onJaettu: (k) => markShared(k),
  };

  const openReview = (i: number, opener?: HTMLElement | null) => {
    if (review == null) openerRef.current = opener ?? (document.activeElement as HTMLElement | null);
    setReview(Math.max(0, Math.min(total - 1, i)));
  };

  const curImgState = q?.image ? imgState(qi) : null;
  const curImgKey = imgKey(qi);
  const revealed = locked;
  const rq = questions[review ?? 0];
  const rp = review != null ? picks[review] : null;
  const rvKind: "ok" | "bad" | "tech" | "skip" = review == null ? "skip" : hist[review] === "ok" ? "ok" : hist[review] === "bad" ? "bad" : hist[review] === "skipped" ? "tech" : "skip";
  const oikeinNyt = sel != null && !!q && q.options[sel] === q.correct;

  /* P5 (17.9.2026): HUD:n logo ja kortistomerkki vievät pois kesken kierroksen,
     eikä tulosta tallenneta mihinkään — yksi harhaosuma hukkasi koko pelin.
     Varmistus kysytään vain kun on jotain hukattavaa: vasta vastatusta
     kysymyksestä eteenpäin. Ensimmäisessä kysymyksessä ennen vastaamista
     poistuminen ei vie mitään, eikä turha dialogi saa olla tiellä. */
  const kierrosKesken = phase === "play" && (qi > 0 || locked || sel != null);
  const varmistaPoistuminen = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!kierrosKesken) return;
    const jatka = window.confirm(
      `Kierros on kesken (kysymys ${Math.min(qi + 1, total)}/${total}). Jos poistut nyt, tulos ei tallennu. Poistutaanko?`,
    );
    if (!jatka) e.preventDefault();
  };

  /* Tulosnäkymän "Vastauksesi"-ruudukko ja tarkasteludialogi: sama komponentti tavallisen visan tuloksessa ja
     pelikehyksen (Megavisat) tuloksessa (Heikki 20.10.2026). */
  const vastaukset = (
    <div className="tng-sumwrap">
      <div className="tng-sumhead">
        <span className="tng-sumlabel">Vastauksesi</span>
        <span className="tng-sumtext">
          {right} oikein, {Math.max(0, total - right - skipped)} väärin{skipped ? `, ${skipped} ohitettu` : ""}
        </span>
        <button type="button" className="tng-ghost tng-ghost--right" onClick={(e) => openReview(0, e.currentTarget)}>
          <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.4 9S3.9 4 9 4s7.6 5 7.6 5-2.5 5-7.6 5S1.4 9 1.4 9z" /><circle cx="9" cy="9" r="2.1" /></svg>
          Katso vastaukset
        </button>
      </div>
      <div className="tng-sumgrid" role="list">
        {questions.map((_, i) => {
          const st = hist[i] === "bad" ? "bad" : hist[i] === "ok" ? "ok" : hist[i] === "skipped" ? "skip" : "todo";
          const label = st === "ok" ? "oikein" : st === "bad" ? "väärin" : st === "skip" ? "ohitettu" : "ei vastattu";
          return (
            <button key={i} type="button" role="listitem" className="tng-sum" data-state={st} aria-label={`Kysymys ${i + 1}, ${label} — avaa vastaus`} onClick={(e) => openReview(i, e.currentTarget)}>
              <i aria-hidden>{st === "ok" ? "✓" : st === "bad" ? "✕" : st === "skip" ? "⤼" : "–"}</i>{i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
  const vaaratIdt = hist.map((v, i) => (v === "bad" ? i : -1)).filter((i) => i >= 0);
  const suodatin = !!quiz.suositukset && vaaratIdt.length > 0;
  const selattavat = suodatin && vainVaarat ? vaaratIdt : questions.map((_, i) => i);
  const rvEdellinen = review == null ? -1 : [...selattavat].reverse().find((i) => i < review) ?? -1;
  const rvSeuraava = review == null ? -1 : selattavat.find((i) => i > review) ?? -1;
  const tarkastelu = review != null && rq ? (
    <div className="tng-overlay">
      <button type="button" className="tng-overlay-close" aria-label="Sulje vastausten tarkastelu" onClick={() => setReview(null)} />
      <div ref={dlgRef} className="tng-dlg" role="dialog" aria-modal="true" aria-label="Vastausten tarkastelu" tabIndex={-1}>
        <div className="tng-dlg-head">
          <span className="tng-dlg-num">Kysymys {review + 1} / {total}</span>
          <span className="tng-rvstate" data-kind={rvKind}>
            <span aria-hidden>{rvKind === "ok" ? "✓" : rvKind === "bad" ? "✕" : rvKind === "tech" ? "⤼" : "–"}</span>
            {rvKind === "ok" ? "Oikein" : rvKind === "bad" ? "Väärin" : rvKind === "tech" ? "Ohitettu" : "Ei vastattu"}
          </span>
          <button type="button" className="tng-iconbtn tng-iconbtn--right" aria-label="Sulje" onClick={() => setReview(null)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          </button>
        </div>
        {suodatin && (
          <div className="tng-suodatin-rivi">
            <button
              type="button"
              className="tng-suodatin"
              aria-pressed={vainVaarat}
              onClick={() => {
                const p = !vainVaarat;
                setVainVaarat(p);
                if (p && review != null && hist[review] !== "bad") setReview(vaaratIdt.find((i) => i > review) ?? vaaratIdt[0]);
              }}
            >
              Vain väärät ({vaaratIdt.length})
            </button>
          </div>
        )}
        <div className="tng-dlg-body">
          {rq.context && <span className="tng-context">{rq.context}</span>}
          <h3 className="tng-dlg-q">{rq.question}</h3>
          {rq.image && (
            <div className="tng-dlg-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={rq.image} alt={`Kysymyksen kuva — oikea vastaus: ${rq.correct}`} />
            </div>
          )}
          <div className="tng-rvrows">
            <div className="tng-rvrow" data-kind={rvKind}>
              <span className="tng-rvrow-l">Sinun vastauksesi</span>
              <span className="tng-rvrow-v">{rp == null ? (rvKind === "tech" ? "Kuva ei latautunut, ei vaikuta tulokseen" : "Ei vastattu") : rq.options[rp]}</span>
            </div>
            <div className="tng-rvrow tng-rvrow--correct">
              <span className="tng-rvrow-l">Oikea vastaus</span>
              <span className="tng-rvrow-v">{rq.correct}</span>
            </div>
          </div>
          {rq.fact && (
            <div className="tng-fb-body">
              <span className="tng-kicker">Tiesitkö?</span>
              <span className="tng-dlg-tip">{rq.fact}</span>
            </div>
          )}
        </div>
        <div className="tng-dlg-foot">
          <button type="button" className="tng-navbtn" aria-label="Edellinen kysymys" disabled={rvEdellinen < 0} onClick={() => { if (rvEdellinen >= 0) setReview(rvEdellinen); }}><span aria-hidden>←</span> Edellinen</button>
          <button type="button" className="tng-navbtn tng-navbtn--right" aria-label="Seuraava kysymys" disabled={rvSeuraava < 0} onClick={() => { if (rvSeuraava >= 0) setReview(rvSeuraava); }}>Seuraava <span aria-hidden>→</span></button>
          {quiz.visa3 && <button type="button" className="tng-navbtn v3-uudelleen" onClick={restart}><span aria-hidden>↻</span> Pelaa uudelleen</button>}
        </div>
      </div>
    </div>
  ) : null;

  /* ── Pelikehys (Megavisat): K2-aloitus ja K4-tulos kehyksestä, K3-pelinäkymä alla ennallaan ── */
  const kehys = quiz.kehys;
  if (kehys && phase === "start") {
    return (
      <PeliKehys iho="tumma">
        <Pelipalkki iho="tumma" peli={kehys.peli} koti={kehys.koti} />
        <main>
          <PeliAloitus
            otsikko={quiz.title}
            lause={kehys.lause}
            toiminto={
              <button type="button" className="pk-nappi" onClick={aloitaNapista}>
                {kehys.aloita ?? "Aloita mega"}
              </button>
            }
            alarivi={kehys.alarivi}
            kaveri={kaveri}
            nainPelaat={kehys.nainPelaat}
          />
        </main>
      </PeliKehys>
    );
  }
  if (kehys && done) {
    const uusi = quiz.related[0];
    const aikamatka = quiz.challengePath.startsWith("/aikamatka/");
    return (
      <PeliKehys iho="tumma">
        <div ref={pageRef}>
        <Pelipalkki iho="tumma" peli={kehys.peli} muunnelma={lyhennettyNimi(quiz.title)} koti={kehys.koti} />
        <main>
          {/* K4 v2 (pelimuotojen kehys 25.10.2026): tulos → läpikäynti → jatko, jako (JaaPainike) ja linkit → seuraava peli → linkit. */}
          <PeliTulos
            luku={`${right}/${total}`}
            yksikko="oikein"
            lause={[tier.body, `${score} pistettä.`].filter(Boolean).join(" ")}
            lisa={
              /* K4: läpikäynti tuloksen alla, oletuksena kiinni (Heikki 20.10.2026: kysymyksiä on paljon). */
              <details className="pk-lapikaynti">
                <summary>
                  Näytä vastauksesi ({total})
                  <span aria-hidden="true">+</span>
                </summary>
                {vastaukset}
              </details>
            }
            vertailu={kaveri ? { oma: { luku: `${right}/${total}`, lyhyt: `${right}/${total}`, arvo: right }, kaveri } : null}
            jakolaji={aikamatka ? "peli" : "visa"}
            jako={aikamatka ? { ...visanJako, tuloslause: shareText } : visanJako}
            jatka={kehys.jatko ?? (kehys.jatko === undefined && uusi ? { teksti: "Pelaa uusi megavisa", href: uusi.href ?? `/peli?quiz_id=${uusi.id}` } : { teksti: "Pelaa uudelleen", onClick: restart })}
            toiminnot={
              /* Ensisijainen jatko on jatka-propissa; uudelleen pelaaminen linkkinä vain sen rinnalla. */
              [...(kehys.lisaJatkot ?? []), ...(kehys.jatko || (kehys.jatko === undefined && uusi) ? [{ teksti: "Pelaa tämä uudestaan", onClick: restart }] : [])]
            }
            seuraavat={kehys.seuraavat}
            jalki={kehys.tulosJalki}
          />
        </main>
        </div>
        {tarkastelu}
      </PeliKehys>
    );
  }

  /* ── Tulosnäkymä (Tulosnäkymä ja jakaminen, vaihe B, 22.10.2026): pelikehyksen palkki + TulosNakyma.
        HUD, prosentti ja "n oikein, m väärin" -toistot pois; tulos näkyy kerran. ── */
  const v3 = quiz.visa3 ?? null;
  if (v3 && phase === "start") {
    return (
      <div style={accentVars}>
        <Alku3 vari={lift(v3.vari)} quiz={quiz} v={v3} kaveri={quiz.haaste ? `Kaverisi sai ${quiz.haaste.oikein}/${quiz.haaste.kysymyksia}` : null} vastaa={aloitaVastauksella} />
      </div>
    );
  }
  if (v3 && done) {
    /* Fanitasot ovat heikoimmasta parhaaseen, TIERS parhaasta heikoimpaan; rajat ovat samat. */
    const taso = quiz.fanitasot?.[TIERS.length - 1 - TIERS.findIndex((t) => pct >= t.min)] ?? tier.title;
    return (
      <div style={accentVars}>
        <div ref={pageRef}>
          <Tulos3 vari={lift(v3.vari)}
            quiz={quiz} v={v3} right={right} total={total} taso={taso}
            vastaukset={questions.map((_, i) => hist[i])}
            avaaVastaukset={(i, el) => openReview(i, el)}
            jako={visanJako}
          />
        </div>
        {tarkastelu}
      </div>
    );
  }
  if (done && !kehys) {
    const lyhyt = lyhennettyNimi(quiz.title);
    const h = quiz.haaste ?? null;
    const hh = quiz.henkilohaaste ?? null;
    return (
      <PeliKehys iho="tumma" style={accentVars}>
        <div ref={pageRef}>
          <Pelipalkki iho="tumma" peli={vk ? quiz.title : lyhyt} koti={hh ? { href: `/henkilo/${hh.slug}`, nimi: henkilonPelit(hh.nimi) } : { href: quiz.hubHref || "/kokoelmat", nimi: category }} />
          <main>
            {quiz.suositukset ? (
              /* Suositukset 1.2: uusi tulosnäkymä kaikissa kokoelmissa (henkilöhaasteen pilotti omallaan). */
              <TulosNakyma12
                right={right}
                total={total}
                score={score}
                haaste={h}
                vastaukset={hist.map((v) => (v === "ok" || v === "bad" || v === "skipped" ? v : undefined))}
                avaaVastaukset={(i, el) => openReview(i, el)}
                jako={visanJako}
                pelaaUudelleen={vk ? null : restart}
                /* Toissijainen linkki: henkilön sivu, laji (urheilu), kaupunki tai kokoelma. Kampanjanostot (visapaketit) eivät
                   kuulu uuteen näkymään, koska ne kilpailevat suositusten kanssa (Heikki 16.12.2026). */
                kokoelma={quiz.henkilo ? { href: quiz.henkilo.href, teksti: quiz.henkilo.nimi }
                  : sk ? sk.lajiLinkki
                  : quiz.paikka?.kaikki ?? { href: quiz.hubHref || "/kokoelmat", teksti: quiz.hubHref ? category : "Kokoelmat" }}
                lisaLinkki={null}
                suositukset={quiz.suositukset}
                lahtoId={quiz.id}
              />
            ) : (
            <TulosNakyma
              right={right}
              total={total}
              score={score}
              lause={h ? `${erotusLause(right - h.oikein)} · ${score} pistettä` : tier.body}
              jatko={hh ? <HaasteJatko {...hh} pelattu="visa" /> : null}
              lisaLinkki={hh ? null : quiz.henkilo ? { href: quiz.henkilo.href, teksti: henkiloRiviTeksti(quiz.henkilo) } : quiz.paketti ?? null}
              kausipelit={quiz.joulupelit ? <Kausipelit pelit={quiz.joulupelit} paikka="tulos" /> : null}
              haaste={h}
              vastaukset={hist.map((v) => (v === "ok" || v === "bad" || v === "skipped" ? v : undefined))}
              avaaVastaukset={(i, el) => openReview(i, el)}
              jako={visanJako}
              seuraavat={sk ? [] : kumpiToiseksi([
                /* Kaupunkisivut: saman paikkakunnan visat ensin ("Lisää Mikkelistä"), sitten ristiinnostot. */
                ...(quiz.paikka?.visat ?? []).map((r) => ({
                  id: r.id,
                  title: r.title,
                  href: r.href ?? `/peli?quiz_id=${r.id}`,
                  kuva: r.kuva ?? null,
                  kuvaPos: r.kuvaPos,
                  ala: quiz.paikka!.otsikko,
                })),
                ...quiz.related.map((r, i) => ({
                  id: r.id,
                  title: r.title,
                  href: r.href ?? `/peli?quiz_id=${r.id}`,
                  kuva: r.kuva ?? null,
                  kuvaPos: r.kuvaPos,
                  /* Nostalgian ehdotukset arvotaan koko kokoelmasta (lib/related.ts), joten ei "Samasta aiheesta" (Heikki 10.12.). */
                  ala: i === 0 && quiz.hubHref !== "/kokoelma/nostalgia" ? "Samasta aiheesta" : r.kokoelma ?? r.meta,
                })),
              ], quiz.kumpi)}
              pelaaUudelleen={vk ? null : restart}
              kaikki={sk ? sk.lajiLinkki : vk ? { href: quiz.hubHref || "/kokoelma/kuvavisat", teksti: "Lisää kuvavisoja" } : quiz.paikka?.kaikki ?? { href: quiz.hubHref || "/kokoelmat", teksti: quiz.hubHref ? category : "Kokoelmat" }}
              /* Pilotti: lajilinkki ("Jääkiekko →") ja kaupunkisivu, jos visalla on paikkakunta (säännöt §4, Tappara). */
              lisaKaikki={sk ? quiz.paikka?.kaikki ?? null : null}
              seuraavaksi={sk ? (
                <SeuraavaksiRivi
                  id="sk-tulos"
                  otsikko="Pelaa seuraavaksi"
                  paikat={[{ paikka: 1, ehdokkaat: sk.p1 }, { paikka: 2, ehdokkaat: sk.p2 }, { paikka: 3, ehdokkaat: sk.p3 }]}
                  meta={{ pilotti: sk.pilotti, nakyma: "tulos", lahde: sk.lahde }}
                />
              ) : null}
              mittaus={sk ? null : { pilotti: null, nakyma: "tulos", lahde: quiz.challengePath }}
            />
            )}
          </main>
        </div>
        {tarkastelu}
      </PeliKehys>
    );
  }

  /* ── PELINÄKYMÄ 1.5 (Heikki 15.12.2026, paketti Tietoniekka-1.5) ──
     Tietovisa ja Kuvavisa samalla rungolla kuin Kumpi?, Kaksi totta yksi tarua ja Järjestä: Pelipalkki (tunnus, pelin
     nimi, paluu kokoelmaan) → Kysymys X / Y, palkki ja pisteet → [kokoelmakuva tai tunnistuskuva | kysymys, A–D,
     oljenkorsi, palaute ja jatko]. Pisteytys, putki, oljenkorret, tallennus ja tapahtumat ovat ennallaan (lock, advance,
     finish yllä). Viimeinen jatko ("Katso tulos") kutsuu finishiä kerran kuten ennenkin. */
  if (phase === "play" && q) {
    const hh = quiz.henkilohaaste ?? null;
    const peliNimi = kehys ? kehys.peli : vk ? quiz.title : quiz.isSankari ? "Päivän visa" : isKuva ? "Kuvavisa" : "Tietovisa";
    const koti = kehys?.koti ?? (hh ? { href: `/henkilo/${hh.slug}`, nimi: henkilonPelit(hh.nimi) } : { href: quiz.hubHref || "/kokoelmat", nimi: quiz.hubHref ? category : "Kokoelmat" });
    const askeleet: Askel[] = questions.map((_, i) => (hist[i] === "ok" ? "ok" : hist[i] === "bad" ? "bad" : i === qi ? "now" : "todo"));
    const voitto = oikeinNyt ? BASE_POINTS + (streak > 1 ? (streak - 1) * STREAK_BONUS : 0) : 0;
    const viimeinen = qi >= total - 1;
    const kuvaSuhde = curImgKey ? suhteet[curImgKey] : undefined;
    /* Lyhyet vaihtoehdot puhelimella 2 × 2, pitkät yhtenä sarakkeena (paketti: Kuvavisa). */
    const ruudukko = isKuva && q.options.every((o) => o.length <= 22);
    const oljenkorsi = q.options.filter((o) => o !== q.correct).length < 2 ? null : (
      <button type="button" className="tg-oljenkorsi" disabled={lifeLeft <= 0 || removed.length > 0 || answersLocked} onClick={useLife}>
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="7.1" /><circle cx="9" cy="9" r="2.6" /><path d="M4 4l3.1 3.1M14 4l-3.1 3.1M4 14l3.1-3.1M14 14l-3.1-3.1" /></svg>
        {lifeLeft <= 0 ? "Oljenkorsi käytetty" : oljenkorsiTotal > 1 ? `Oljenkorsi ×${lifeLeft} · poista 2 väärää` : "Oljenkorsi · poista 2 väärää"}
      </button>
    );
    const kuva = q.image ? (
      <figure className="tg-kuva" style={kuvaSuhde ? ({ "--tg-suhde": kuvaSuhde } as React.CSSProperties) : undefined}>
        <div className="tg-kuva-kehys">
          {curImgState !== "ready" && curImgState !== "error" && <div className="tng-skeleton" aria-hidden />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={curImgKey ?? "img"}
            ref={imgRef}
            src={curImgKey ?? undefined}
            alt={revealed ? `Kysymyksen kuva — oikea vastaus: ${q.correct}` : "Kysymys perustuu kuvan tunnistamiseen"}
            decoding="async"
            onLoad={(e) => {
              const el = e.currentTarget;
              if (!curImgKey) return;
              if (el.naturalWidth && el.naturalHeight) setSuhteet((m) => ({ ...m, [curImgKey]: el.naturalWidth / el.naturalHeight }));
              setImgs((m) => ({ ...m, [curImgKey]: "ready" }));
            }}
            onError={() => { if (curImgKey) setImgs((m) => ({ ...m, [curImgKey]: "error" })); }}
          />
          {curImgState === "ready" && (
            <button
              type="button"
              className="tg-kuva-nappi"
              aria-label="Suurenna kuva"
              onClick={(e) => { zoomOpenerRef.current = e.currentTarget; setZoom(true); }}
            >
              <span className="tg-suurenna" aria-hidden="true">＋ Suurenna kuva</span>
            </button>
          )}
          {curImgState === "error" && (
            <div className="tng-imgerr">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFA88F" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 5.5h18v13H3zM3 15l5-4 4 3 3-2.5 6 4.5" /><path d="M2 2l20 20" /></svg>
              <span className="tng-imgerr-t">Kuvaa ei voitu ladata</span>
              <span className="tng-imgerr-p">Tekninen virhe ei ole väärä vastaus: se ei vie pisteitä eikä katkaise putkea.</span>
              <div className="tng-imgerr-row">
                <button type="button" className="tng-ghost tng-ghost--outline" onClick={retryImg}>Yritä uudelleen</button>
                <button type="button" className="tng-ghost tng-ghost--dashed" onClick={skipTechnical}>Ohita teknisen virheen vuoksi <span aria-hidden>→</span></button>
              </div>
            </div>
          )}
        </div>
        {/* Siirtymäaika (lib/lahdesivu.ts): vain kuvat, joiden tekijä ja lisenssi eivät vielä ole lähdesivulla. */}
        {krediittiPelissa(q.credit) ? <figcaption className="tg-krediitti">Kuva · {krediittiPelissa(q.credit)}</figcaption> : null}
        <span className="tg-sr" role="status" aria-live="polite">
          {curImgState === "loading" ? "Kuva latautuu…" : curImgState === "error" ? "Kuvaa ei voitu ladata." : ""}
        </span>
      </figure>
    ) : null;
    return (
      <PeliKehys iho="tumma" style={accentVars}>
        <div ref={pageRef}>
          <Pelipalkki iho="tumma" peli={peliNimi} koti={koti} pelissa paluuNuoli tunnusKeskella={!!v3} onPoistu={varmistaPoistuminen} />
          <main id="main">
            {v3 && <h1 className="tg-sr">{quiz.title}</h1>}
            <PeliAlue laji={isKuva || q.image ? "kuva" : "visa"} className={v3 ? "v3-peli" : undefined}>
              <PeliEteneminen
                nyt={qi + 1}
                yhteensa={total}
                askeleet={askeleet}
                tila={<PisteTila pisteet={score} putki={isKuva ? null : streak} />}
                sr={`Kysymys ${qi + 1}/${total}, ${right} oikein, ${score} pistettä`}
              />
              <div className="tg-grid">
                {kuva ?? (v3 ? null : <PeliMedia kuva={quiz.mediaKuva !== undefined ? quiz.mediaKuva : quiz.bgImg || null} kuvaPos={quiz.mediaKuvaPos} srcSet={quiz.mediaSrcSet ?? undefined} otsikko={lyhennettyNimi(quiz.title)} ala={q.context ?? null} />)}
                <section className="tg-tehtava">
                  <PeliKysymys ref={qhRef} avain={`${qi}:${q.question}`} pitka={q.question.length > 100}>{q.question}</PeliKysymys>
                  <Vaihtoehdot ref={ryhmaRef} label="Vastausvaihtoehdot" ruudukko={ruudukko} kiireinen={answersLocked}>
                    {q.options.map((text, i) => {
                      const gone = removed.includes(i) && !locked;
                      const oikea = text === q.correct;
                      const oma = locked && i === sel;
                      const tila: VaihtoehtoTila = gone ? "poistettu" : locked ? (oikea ? "oikein" : oma ? "vaarin" : "muu") : sel === i ? "valittu" : "";
                      const leima = locked ? [oikea ? "Oikea vastaus" : "", oma ? "Oma valinta" : ""].filter(Boolean).join(" · ") : "";
                      return (
                        <Vaihtoehto
                          key={`${qi}-${i}`}
                          tunnus={KEYS[i]}
                          tila={tila}
                          leima={leima || undefined}
                          lukittu={locked}
                          disabled={gone || (answersLocked && !locked)}
                          liike={oma ? (oikea ? "pop" : "shake") : undefined}
                          ariaLabel={`${KEYS[i]}. ${text}${gone ? " — poistettu oljenkorrella" : leima ? `, ${leima.toLowerCase()}` : ""}`}
                          onClick={() => lock(i)}
                        >
                          {text}
                        </Vaihtoehto>
                      );
                    })}
                  </Vaihtoehdot>
                  {locked ? (
                    <PeliPalaute
                      ref={nextBtnRef}
                      tulos={oikeinNyt ? "ok" : "bad"}
                      otsikko={oikeinNyt ? "Oikein!" : "Väärin!"}
                      lisa={`+${voitto} p`}
                      jatkoTeksti={viimeinen ? "Katso tulos" : "Seuraava"}
                      onJatko={advance}
                    >
                      {q.fact ? <p>{q.fact}</p> : null}
                    </PeliPalaute>
                  ) : (
                    <PeliTyokalut>
                      {answersLocked && curImgState !== "error" ? <span className="tg-ohje" role="status">Kuva latautuu…</span> : oljenkorsi}
                      <span className="tg-vihje" aria-hidden="true">Vastaa myös näppäimillä A–D</span>
                    </PeliTyokalut>
                  )}
                  <span className="tg-sr" role="status" aria-live="polite">
                    {locked ? `${oikeinNyt ? "Oikein." : `Väärin. Oikea vastaus: ${q.correct}.`} +${voitto} pistettä.${q.fact ? ` ${q.fact}` : ""}` : ""}
                  </span>
                </section>
              </div>
            </PeliAlue>
          </main>
        </div>
        {zoom && q.image && (
          <div className="tng-zoom">
            <div className="tng-zoom-head">
              <span className="tng-zoom-l">Suurennettu kuva</span>
              <button type="button" className="tng-iconbtn tng-iconbtn--right" aria-label="Sulje suurennettu kuva" onClick={() => setZoom(false)}>
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
              </button>
            </div>
            <div ref={zoomRef} className="tng-zoom-body" role="dialog" aria-modal="true" aria-label="Kysymyksen kuva suurennettuna" tabIndex={-1}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={curImgKey ?? undefined} alt={revealed ? `Kysymyksen kuva — oikea vastaus: ${q.correct}` : "Kysymys perustuu kuvan tunnistamiseen"} />
            </div>
          </div>
        )}
      </PeliKehys>
    );
  }

  return (
    <div ref={rootRef} className="tng" style={accentVars} data-kuva={isKuva ? "1" : undefined} data-plate={isKuva ? (q?.plate ?? quiz.plate ?? "tumma") : undefined}>
      {/* Taustakuva vain tekstivisoissa: hero-aloitusnäkymällä on oma kuvansa,
          ja kuvavisoissa (K1, 17.9.2026) kysymyskuva on itse sisältö eikä sen
          kanssa saa kilpailla toinen kuvakerros. Tyhjä bgImg = tasainen pohja. */}
      {mode !== "hero" && !isKuva && quiz.bgImg ? (
        <>
          <div className="tng-bg" aria-hidden style={{ backgroundImage: `url(${quiz.bgImg})` }} />
          <div className="tng-bgshade" aria-hidden />
        </>
      ) : null}
      <div className="tng-topline" aria-hidden />

      <div ref={pageRef} className="tng-page">
        {/* ── HUD ── */}
        <header className="tng-top">
          <div className="tng-brand">
            <a className="tng-logo" href="/" aria-label="Tietoniekka etusivu" onClick={varmistaPoistuminen}><b>TIETO</b><span>NIEKKA</span></a>
            <span className="tng-brandsep" aria-hidden />
            {/* T5 (UX-korjaus 17.9.2026): kortistomerkki oli pelkkä teksti, joten
                pelisivulta ei päässyt takaisin kokoelmaan kuin logon kautta (etusivu). */}
            {quiz.hubHref ? (
              <a className="tng-cat" href={quiz.hubHref} onClick={varmistaPoistuminen}>
                {category}
              </a>
            ) : (
              <span className="tng-cat">{category}</span>
            )}
          </div>
          {vk && phase === "start" && (
            <span className="vv-hud">
              <span className="vv-hud-pitka">Viikko {vk.viikko} · voimassa {vk.voimassaAsti} asti</span>
              <span className="vv-hud-lyhyt">{vk.voimassaAsti.replace(/^su/, "Su")} asti</span>
            </span>
          )}
        </header>

        <main className="tng-main" data-mode={mode}>
          {/* ── Aloitusnäkymä: HERO (CD kierros 4–5) ──
              Kuvaa ei mitoiteta: sisältölohko saa enintään 37 % korkeudesta ja
              kuva täyttää kaiken mitä jää, joten "Aloita visa" on aina näkyvissä
              ilman vieritystä myös 360 × 640:ssä. Vaaka ≥ 768 px = 1c (kuva
              kirkkaana, tummennus vain tekstin puolella), pysty = 2b pystyjuliste. */}
          {phase === "start" && hero && (
            <section className="tng-hero" data-kind={hero.kind} data-side={hero.side} data-mode={hero.mode ?? "cover"} data-sovitus={hero.sovitus} aria-label="Visan aloitus">
              <div className="tng-heroview">
                {/* Kuvakerros: vaakanäkymässä koko heron tausta kuten ennen; mobiilissa (< 768 px)
                    oma 6:5-alue tekstin yläpuolella (handoff "Visan pääkuva mobiili" 7.10.2026).
                    fit-blur-tilan sumennettu taustakopio näkyy vain mobiilissa. */}
                {hero.image && (
                  <div className="tng-heromedia">
                    {hero.mode === "fit-blur" && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img className="tng-heroblur" src={hero.image} srcSet={hero.srcSet ?? undefined} sizes="100vw" alt="" aria-hidden decoding="async" />
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="tng-heroimg"
                      src={hero.image}
                      srcSet={hero.srcSet ?? undefined}
                      sizes="100vw"
                      alt={hero.alt ?? ""}
                      fetchPriority="high"
                      decoding="async"
                      onError={heroImgError}
                      style={{ objectPosition: `${Math.round(hero.focalX * 100)}% ${Math.round(hero.focalY * 100)}%` }}
                    />
                    <div className="tng-herofade" aria-hidden />
                  </div>
                )}
                <div className="tng-heroshade" aria-hidden />

                <div className="tng-herobody">
                  <nav className="tng-crumbs" aria-label="Murupolku">
                    <a href="/">Etusivu</a>
                    <span aria-hidden>/</span>
                    <a href={quiz.hubHref}>{quiz.collectionLabel}</a>
                    <span aria-hidden>/</span>
                    <span aria-current="page">{quiz.title}</span>
                  </nav>
                  {quiz.henkilo ? (
                    /* Rooli näkyy henkilösivurivillä (C6 15.11.2026), joten tunnisteessa vain kokoelma. */
                    <span className="tng-herocat"><i aria-hidden />{category}</span>
                  ) : (
                    <span className="tng-herocat"><i aria-hidden />{hero.roleLabel ? `${category} · ${hero.roleLabel}` : quiz.genreLabel && quiz.genreLabel.toLowerCase() !== category.toLowerCase() ? `${category} · ${quiz.genreLabel}` : category}</span>
                  )}
                  <h1 ref={startH1Ref} className="tng-heroh1" data-len={heroLen} data-lwb={heroLw >= 18 ? "xl" : heroLw >= 14 ? "l" : undefined} style={{ ["--tng-lw" as string]: heroLw }}>{/* Safari ei katkaise yhdysmerkistä keep-all-otsikossa (Kiekko-Vantaa 320 px, 3.11.2026). */}{quiz.title.replace(/(?<=\p{L})-(?=\p{L})/gu, "-\u200B")}</h1>
                  {/* Vaihe A (21.10.2026): haastebanneri myös herollisessa aloituksessa (/visa/<slug>?tulos=). */}
                  {quiz.haaste ? (
                    <p className="tng-start-chal tng-start-chal--hero">
                      <b>{kaveri!.otsikko}</b>
                      <span>{kaveri!.rivi}</span>
                    </p>
                  ) : (
                    quiz.teaser && <p className="tng-herop">{quiz.teaser}</p>
                  )}
                  <div className="tng-herorow">
                    <button type="button" className="tng-herobtn tn-cta-lime" onClick={aloitaNapista}>Aloita visa <span aria-hidden>→</span></button>
                    <span className="tng-herometa">{countLabel}</span>
                  </div>
                  {quiz.henkilo && <HenkiloRivi h={quiz.henkilo} />}
                  <VisassaMukana hlot={quiz.mukana} />
                </div>

                {/* Henkilövisan kuvapaneeli: vaakanäkymässä täyskorkea oikea laita,
                    pystyssä piilossa (kuva näkyy julisteena taustalla). */}
                {hero.kind === "henkilo" && hero.image && (
                  <div className="tng-herocard" aria-hidden>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hero.image}
                      srcSet={hero.srcSet ?? undefined}
                      sizes="(min-aspect-ratio: 1/1) 44vw, 100vw"
                      alt=""
                      decoding="async"
                      onError={heroImgError}
                    />
                  </div>
                )}

              </div>

                {/* Kaupunkisivut (7.11.2026): saman paikkakunnan visat ensin omana ryhmänään ("Lisää Mikkelistä") ja linkki
                    kaupunkisivulle; muuten ristiinnostot kuten ennen. */}
                {/* "Pelaa seuraavaksi" -pilotti (Heikki 11.11.): pilotin visoissa aloitusnäkymä on ilman ehdotuksia. */}
                {sk ? null : quiz.paikka && quiz.paikka.visat.length > 0 ? (
                <div className="tng-heromore" data-tn-entry="visasivu:paikkakunta">
                  <div className="tng-heromore-head">
                    <span className="tng-heromore-t">{quiz.paikka.otsikko}</span>
                    {quiz.paikka.kaikki
                      ? <a className="tng-heromore-all" href={quiz.paikka.kaikki.href}>{quiz.paikka.kaikki.teksti} →</a>
                      : <a className="tng-heromore-all" href={quiz.hubHref}>{quiz.collectionLabel} →</a>}
                  </div>
                  <div className="tng-heromore-grid">
                    {quiz.paikka.visat.slice(0, 3).map((r) => (
                      <a key={r.id} className="tng-herorec" href={r.href ?? quiz.hubHref}>
                        {r.title}
                        <span>{r.meta}</span>
                      </a>
                    ))}
                  </div>
                </div>
                ) : quiz.related.length > 0 && (
                <div className="tng-heromore" data-tn-entry="visasivu:ristiinnosto">
                  <div className="tng-heromore-head">
                    <span className="tng-heromore-t">Pelaa myös näitä</span>
                    <a className="tng-heromore-all" href={quiz.hubHref}>{quiz.collectionLabel} →</a>
                  </div>
                  <div className="tng-heromore-grid">
                    {quiz.related.slice(0, 3).map((r) => (
                      <a key={r.id} className="tng-herorec" href={r.href ?? quiz.hubHref}>
                        {r.title}
                        <span>{r.ika && <><IkaMerkki ika={r.ika} /> </>}{r.meta}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ── Viikkovisan aloitusnäkymä (10A Sinetti, kierros 11 korjattuna) ── */}
          {phase === "start" && vk && (
            <section className="vv-start" aria-label="Viikkovisan aloitus">
              <div className="vv-start-teksti">
                <h1 className="vv-wordmark">
                  Viikkovisa
                  <span className="tng-sr"> {vk.viikko} · {vk.kategoria}</span>
                </h1>
                <div className="vv-start-kat" aria-hidden="true">
                  <span className="vv-start-katikoni"><KuvatIkoni /></span>
                  <span className="vv-start-katnimi">{vk.kategoria}</span>
                </div>
                {/* Mobiilissa sinetti tekstipalstan sisällä (CSS valitsee kumman). */}
                <ViikkoSinetti viikko={vk.viikko} vali={vk.vali} />
                <div className="vv-start-meta">
                  <span>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#8E8676" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="8.6" cy="9.6" r="1.7" /><path d="M3.6 17.4 9 12.6l4.2 3.6 3.1-2.6 4.1 3.4" /></svg>
                    {total} kuvaa, yksi yritys
                  </span>
                  <i aria-hidden />
                  <span>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#8E8676" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                    uusi maanantaina
                  </span>
                </div>
                {quiz.teaser && <p className="vv-start-p">{quiz.teaser}</p>}
                {viikkoTulos ? (
                  <>
                    <div className="vv-start-tulos">
                      <span className="vv-start-tulos-l">Sinun tuloksesi</span>
                      <span className="vv-start-tulos-v">{viikkoTulos.oikein}<i>/</i>{viikkoTulos.kysymyksia}</span>
                      <span className="vv-start-tulos-p">Yksi yritys viikossa. Uusi viikkovisa maanantaina.</span>
                    </div>
                    <div className="vv-start-row">
                      <button type="button" className="vv-btn" onClick={(e) => openReview(0, e.currentTarget)}>Katso vastaukset</button>
                      <a className="vv-link" href={quiz.hubHref}>Lisää kuvavisoja <span aria-hidden>→</span></a>
                    </div>
                  </>
                ) : (
                  <div className="vv-start-row" data-odottaa={viikkoTarkistettu ? undefined : "1"}>
                    <button type="button" className="vv-btn" onClick={aloitaNapista} disabled={!viikkoTarkistettu}>Aloita <span aria-hidden>→</span></button>
                    <span className="vv-start-aika">noin {Math.max(1, Math.round((total * 16) / 60))} min · {vk.jaljellaTeksti}</span>
                  </div>
                )}
              </div>
              <ViikkoSinetti viikko={vk.viikko} vali={vk.vali} />
              {vk.kollaasi.length > 0 && (
                <div className="vv-kollaasi" aria-hidden="true">
                  {vk.kollaasi.slice(0, 4).map((k, i) => (
                    <figure key={`${k.src}-${i}`} className="vv-kollaasi-kuva" data-grafiikka={k.grafiikka ? "1" : undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={k.src} alt="" loading="lazy" draggable={false} />
                    </figure>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ── Aloitusnäkymä: vanha malli (visat joilla ei vielä hero-dataa, ei viikkovisa) ── */}
          {phase === "start" && !hero && !vk && (
            <section className="tng-start" aria-label="Visan aloitus">
              <span className="tng-start-cat"><i aria-hidden />{category}</span>
              {/* T5: murupolku aloitusnäkymään — Etusivu / Kuvavisat / Lippuvisa. */}
              {quiz.hubHref && (
                <nav className="tng-start-crumbs" aria-label="Murupolku">
                  <a href="/">Etusivu</a>
                  <span aria-hidden="true">/</span>
                  <a href={quiz.hubHref}>{category}</a>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{quiz.title}</span>
                </nav>
              )}
              <h1 ref={startH1Ref} className="tng-start-h1">{quiz.title}</h1>
              {/* K3: haastelinkistä tultaessa kerrotaan heti paljonko on
                  voitettavaa — se on koko linkin syy. */}
              {quiz.haaste && (
                <p className="tng-start-chal">
                  <b>{kaveri!.otsikko}</b>
                  <span>{kaveri!.rivi}</span>
                </p>
              )}
              {quiz.teaser && <p className="tng-start-p">{quiz.teaser}</p>}
              <div className="tng-start-row">
                <button type="button" className="tng-start-btn tn-cta-lime" onClick={aloitaNapista}>Aloita visa <span aria-hidden>→</span></button>
                <span className="tng-start-count">{countLabel}</span>
              </div>
              {quiz.henkilo && <HenkiloRivi h={quiz.henkilo} />}
              <VisassaMukana hlot={quiz.mukana} />
            </section>
          )}

          {/* ── Tulosnäkymä ── */}
          {/* Tulosnäkymä renderöidään omana näkymänään (TulosNakyma, vaihe B, 22.10.2026) — ks. yllä. */}
        </main>
      </div>

      {/* ── Vastausten tarkastelu ── */}
      {tarkastelu}
    </div>
  );
}
