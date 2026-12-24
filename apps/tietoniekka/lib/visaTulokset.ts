// Visan viimeisin tulos tässä selaimessa (tn_quiz_results, sama avain kuin GameClientissa ja henkilösivun pelihyllyssä):
// { [quizzes.id]: { right, total } }. Pelattu-tieto itsessään on lib/pelatutPelit.ts:ssä.
const AVAIN = "tn_quiz_results";

export type VisaTulos = { right: number; total: number };

export function lueTulokset(): Record<string, VisaTulos> {
  try {
    const t = JSON.parse(window.localStorage.getItem(AVAIN) ?? "{}") as Record<string, VisaTulos> | null;
    return t && typeof t === "object" ? t : {};
  } catch {
    return {};
  }
}

/** Kutsu ennen merkitseVisaPelatuksi-kutsua: sen tapahtuma päivittää näkymät, jotka lukevat tuloksen. */
export function tallennaTulos(quizId: string, tulos: VisaTulos) {
  try {
    window.localStorage.setItem(AVAIN, JSON.stringify({ ...lueTulokset(), [quizId]: tulos }));
  } catch {
    /* estetty muisti: kortissa näkyy "Pelattu" ilman tulosta */
  }
}
