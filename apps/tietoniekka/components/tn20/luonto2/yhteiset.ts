"use client";
// LUONTO 2.0 — selaimen yhteiset apurit: yksi ääni kerrallaan, kirjaus, keskeneräisen pelin muisti ja pisteytys.
import { getSupabase } from "@/lib/supabase";
import { lisaaPelirivi, seurantaKentat } from "@/lib/seuranta";
import { kirjaaAloitus, kirjaaValmis } from "@/lib/pelimittaus";

/* ─── Ääni: vain yksi soi kerrallaan, ja vain käyttäjän käynnistämänä (ALOITA §3) ─────────────────────────────── */

let nykyinen: HTMLAudioElement | null = null;
const kuuntelijat = new Set<(src: string | null) => void>();

export function soita(src: string): HTMLAudioElement {
  if (nykyinen && !nykyinen.paused) nykyinen.pause();
  const a = new Audio(src);
  a.preload = "auto";
  nykyinen = a;
  const ilmoita = (s: string | null) => kuuntelijat.forEach((f) => f(s));
  a.addEventListener("ended", () => ilmoita(null));
  a.addEventListener("pause", () => ilmoita(null));
  a.addEventListener("play", () => ilmoita(src));
  void a.play().catch(() => ilmoita(null));
  return a;
}
export function pysayta() {
  if (nykyinen && !nykyinen.paused) nykyinen.pause();
}
export function kuunteleSoitinta(f: (src: string | null) => void) {
  kuuntelijat.add(f);
  return () => void kuuntelijat.delete(f);
}

/* ─── Kirjaus ──────────────────────────────────────────────────────────────────────────────────────────────────
   ALOITA: esikatselun pelejä ei kirjata analytiikkaan eikä tuotantokantaan. Tuotannossa tietovisan valmis kierros
   tallentuu quiz_plays-tauluun samalla asteikolla kuin GameClientissa (lisaaPelirivi, joka kirjaa samalla
   valmiin yhtenäiseen pelimittaukseen). Aloitukset sekä megan, kuvapelien ja äänisarjan valmiit kirjataan suoraan
   lib/pelimittaus.ts:llä; tietovisan kohde on visan id kuten GameClientissa. Esikatselussa tapahtumat kirjataan vain
   selaimen muistiin (window.__luontoKirjaus ja sessionStorage ln2-kirjaus), jotta testit voivat tarkistaa
   ensimmäisen vastauksen kertakirjauksen. */

export type Kirjaus = { tapahtuma: "aloitus" | "valmis"; pelimuoto: string; kohde: string; oikein?: number; yhteensa?: number; pisteet?: number; /** Lähde (data-tn-entry), esikatselun tarkistusta varten. */ entry?: string | null; t: number };

export const tuotannossa = () => process.env.NEXT_PUBLIC_VERCEL_ENV === "production";

function muistiin(k: Kirjaus) {
  try {
    const w = window as unknown as { __luontoKirjaus?: Kirjaus[] };
    (w.__luontoKirjaus ??= []).push(k);
    const s = JSON.parse(sessionStorage.getItem("ln2-kirjaus") || "[]") as Kirjaus[];
    s.push(k);
    sessionStorage.setItem("ln2-kirjaus", JSON.stringify(s.slice(-200)));
  } catch {
    /* yksityinen selaus */
  }
}

function istunto(): string {
  try {
    let id = localStorage.getItem("tn_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("tn_session_id", id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

export function kirjaa(k: Omit<Kirjaus, "t" | "entry"> & { quizId?: string }) {
  const rivi: Kirjaus = { tapahtuma: k.tapahtuma, pelimuoto: k.pelimuoto, kohde: k.kohde, oikein: k.oikein, yhteensa: k.yhteensa, pisteet: k.pisteet, t: Date.now() };
  if (!tuotannossa()) {
    try {
      rivi.entry = sessionStorage.getItem("tn_last_entry");
    } catch {
      /* yksityinen selaus */
    }
    return muistiin(rivi);
  }
  if (k.tapahtuma === "aloitus") return kirjaaAloitus(k.pelimuoto, k.quizId ?? k.kohde, { rinnakkain: true });
  if (k.pelimuoto !== "tietovisa") return kirjaaValmis(k.pelimuoto, k.kohde, { oikein: k.oikein, yhteensa: k.yhteensa, ...seurantaKentat() });
  if (k.quizId && k.yhteensa) {
    const sb = getSupabase();
    if (!sb) return;
    const max = k.yhteensa * PERUS + ((k.yhteensa * (k.yhteensa - 1)) / 2) * PUTKI;
    void lisaaPelirivi(sb, "quiz_plays", {
      id: crypto.randomUUID(), quiz_id: k.quizId, platform: "tietoniekka", score: k.pisteet ?? 0, total: max, session_id: istunto(), shared: false,
    }).catch(() => {});
  }
}

/* ─── Pisteytys: sama kuin tietovisassa ja megassa (100 p + putkibonus 50 p / porras) ─────────────────────────── */

export const PERUS = 100;
export const PUTKI = 50;
export const pisteetVastauksesta = (oikein: boolean, putki: number) => (oikein ? PERUS + (putki > 1 ? (putki - 1) * PUTKI : 0) : 0);

/* ─── Keskeneräisen pelin muisti (sessionStorage): selatessa ja sivulle palatessa peli jatkuu samasta kohdasta ─── */

export function lueMuisti<T>(avain: string): T | null {
  try {
    return JSON.parse(sessionStorage.getItem(`ln2:${avain}`) || "null") as T | null;
  } catch {
    return null;
  }
}
export function tallennaMuisti(avain: string, arvo: unknown) {
  try {
    if (arvo == null) sessionStorage.removeItem(`ln2:${avain}`);
    else sessionStorage.setItem(`ln2:${avain}`, JSON.stringify(arvo));
  } catch {
    /* yksityinen selaus: peli toimii ilman muistia */
  }
}

/** Esikatselun testiparametrit (?pvm=2026-12-27, ?kausi=kevat). Tuotannossa ei käytössä. */
export function testiParametri(nimi: "pvm" | "kausi"): string | null {
  if (tuotannossa()) return null;
  try {
    return new URLSearchParams(location.search).get(nimi);
  } catch {
    return null;
  }
}

export function helsinkiIso(): string {
  const p = testiParametri("pvm");
  if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date());
}

/** Seuraava-nappi näkyviin myös Safarin alapalkin yläpuolelle (scroll-margin-bottom CSS:ssä). */
export function naytaNappi(el: HTMLElement | null) {
  if (!el) return;
  requestAnimationFrame(() => {
    const r = el.getBoundingClientRect();
    const ala = window.innerHeight - 96;
    if (r.bottom > ala || r.top < 0) el.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  });
}
