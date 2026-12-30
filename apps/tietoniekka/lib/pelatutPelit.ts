// PELATUT PELIT (Juhlat-sivun Joulun haaste, Heikki 14.12.2026): pelit, joilla ei ole quizzes-riviä, jäävät tämän selaimen
// muistiin, kun kierros on pelattu loppuun. Visat ovat edelleen listassa tn_played_quizzes (quizzes.id). Ei kantaan.
// Avaimet: "kaksi_totta:joulu", "jarjesta:joululaulut" (kirjaaPelimuotoPeli), "kumpi:joulu", "paketti:joulu",
// "paketti:joulu:lapset" (visapaketin vetäjän tai television näkymä loppuun, tai puolet pakettisivun vastauksista avattu),
// "kuvavisa:linnut" (kuvavisan kierros loppuun, kirjaaPelimuotoPeli).
// Suositukset 1.2 (sääntökirja §3): pelin päättyminen merkitään ennen suositusten muodostamista, myös tuloksella 0.
// Kun selaimen muisti on estetty, merkinnät pysyvät tämän sivun muistissa (istunto), eikä eri laitteita yhdistetä.
import { helsinginPaiva } from "@/lib/aika";
import type { Historia } from "@/lib/seuraavaksi/valinta";

const PELIT = "tn_pelatut_pelit";
const VISAT = "tn_played_quizzes";
/** Sama sivu kuulee merkinnän heti; muut välilehdet storage-tapahtumasta. */
export const PELATTU_TAPAHTUMA = "tn-pelattu";

/** Istunnon muisti, kun localStorage ei ole käytössä (yksityinen selaus, estetty tallennus). */
const muisti: Record<string, Set<string>> = { [PELIT]: new Set(), [VISAT]: new Set() };

function lista(avain: string): string[] {
  const oma = [...(muisti[avain] ?? [])];
  try {
    const t = JSON.parse(window.localStorage.getItem(avain) ?? "[]");
    const l = Array.isArray(t) ? t.filter((x): x is string => typeof x === "string") : [];
    return [...new Set([...l, ...oma])];
  } catch {
    return oma;
  }
}

function lisaa(avain: string, arvo: string) {
  muisti[avain]?.add(arvo);
  const l = lista(avain);
  try {
    if (!JSON.parse(window.localStorage.getItem(avain) ?? "[]").includes?.(arvo)) {
      window.localStorage.setItem(avain, JSON.stringify(l.includes(arvo) ? l : [...l, arvo]));
    }
  } catch { /* estetty muisti: tieto säilyy vain tämän sivun muistissa */ }
  try { window.dispatchEvent(new Event(PELATTU_TAPAHTUMA)); } catch { /* ei ikkunaa */ }
}

/** Peli muistiin ja päivä, jona se viimeksi pelattiin (ehdotusmallin 2. kaista: ei tänään jo pelattua). */
export const merkitsePeliPelatuksi = (avain: string) => { merkitsePaiva(avain); lisaa(PELIT, avain); };
export const merkitseVisaPelatuksi = (quizId: string) => lisaa(VISAT, quizId);

const PVM = "tn_pelattu_pvm";
/** Samat seitsemän päivää kuin visoilla (etusivu5/PelattuTanaan). */
const PVM_SAILYY_MS = 7 * 864e5;
function merkitsePaiva(avain: string) {
  try {
    const { iso } = helsinginPaiva(), raja = new Date(Date.parse(iso) - PVM_SAILYY_MS).toISOString().slice(0, 10);
    const m = Object.entries(JSON.parse(window.localStorage.getItem(PVM) ?? "{}") as Record<string, string>).filter(([, pvm]) => pvm >= raja);
    window.localStorage.setItem(PVM, JSON.stringify({ ...Object.fromEntries(m), [avain]: iso }));
  } catch { /* estetty muisti */ }
}

/** Visojen id:t ja pelien avaimet samassa joukossa. */
export const luePelatut = (): Set<string> => new Set([...lista(VISAT), ...lista(PELIT)]);

/** Suositusten valinnan historia (lib/seuraavaksi/valinta.ts). Estetty muisti → istunnon merkinnät. */
export function lueHistoria(): Historia {
  const iso = helsinginPaiva().iso;
  let ls: Storage | null = null;
  try { ls = window.localStorage; } catch { ls = null; }
  let tanaan: Record<string, string> = {};
  try { tanaan = JSON.parse(ls?.getItem(PVM) ?? "{}") as Record<string, string>; } catch { tanaan = {}; }
  return {
    visat: new Set(lista(VISAT)),
    pelit: new Set(lista(PELIT)),
    tanaan,
    iso,
    avain: (k) => {
      try { return ls?.getItem(k) ?? null; } catch { return null; }
    },
  };
}
