// PELATUT PELIT (Juhlat-sivun Joulun haaste, Heikki 14.12.2026): pelit, joilla ei ole quizzes-riviä, jäävät tämän selaimen
// muistiin, kun kierros on pelattu loppuun. Visat ovat edelleen listassa tn_played_quizzes (quizzes.id). Ei kantaan.
// Avaimet: "kaksi_totta:joulu", "jarjesta:joululaulut" (kirjaaPelimuotoPeli), "kumpi:joulu", "paketti:joulu",
// "paketti:joulu:lapset" (visapaketin vetäjän tai television näkymä loppuun, tai puolet pakettisivun vastauksista avattu).
const PELIT = "tn_pelatut_pelit";
const VISAT = "tn_played_quizzes";
/** Sama sivu kuulee merkinnän heti; muut välilehdet storage-tapahtumasta. */
export const PELATTU_TAPAHTUMA = "tn-pelattu";

function lista(avain: string): string[] {
  try {
    const t = JSON.parse(window.localStorage.getItem(avain) ?? "[]");
    return Array.isArray(t) ? t.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function lisaa(avain: string, arvo: string) {
  const l = lista(avain);
  if (l.includes(arvo)) return;
  try {
    window.localStorage.setItem(avain, JSON.stringify([...l, arvo]));
    window.dispatchEvent(new Event(PELATTU_TAPAHTUMA));
  } catch { /* estetty muisti: tieto ei säily */ }
}

export const merkitsePeliPelatuksi = (avain: string) => lisaa(PELIT, avain);
export const merkitseVisaPelatuksi = (quizId: string) => lisaa(VISAT, quizId);

/** Visojen id:t ja pelien avaimet samassa joukossa. */
export const luePelatut = (): Set<string> => new Set([...lista(VISAT), ...lista(PELIT)]);
