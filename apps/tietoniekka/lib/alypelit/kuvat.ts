// ÄLYPELIT — teemakuvat (omat kopiot, krediitit lib/kuvalahteet.ts → /kuvien-lahteet). Yksi hyvä teemakuva per aihe,
// päivän tekstit vaihtuvat (01-HUBI: uutta kuvaa ei tarvita joka päivälle). Tuntematon avain → null → graafinen varakuva.
// Tiedostonimet ovat aiheen nimiä, eivät koskaan vastauksia.
export type TeemaKuva = { src: string; srcSet: string; leveys: number; korkeus: number };

const aly = (avain: string, k: number): TeemaKuva => ({
  src: `/20/alypelit/${avain}-1200.webp`,
  srcSet: `/20/alypelit/${avain}-640.webp 640w, /20/alypelit/${avain}-1200.webp 1200w`,
  leveys: 1200,
  korkeus: k,
});
/* Etusivun aihekortit (omat kopiot, krediitit kuvalahteet.ts "etusivu"). */
const etusivu = (avain: string): TeemaKuva => ({ src: `/20/etusivu/aihe-${avain}.webp`, srcSet: `/20/etusivu/aihe-${avain}.webp 720w`, leveys: 720, korkeus: 480 });

const KUVAT: Record<string, TeemaKuva> = {
  rock: aly("rock", 675),
  band: aly("band", 660),
  stage: aly("stage", 675),
  cd: aly("cd", 675),
  animal: aly("animal", 675),
  world: aly("world", 675),
  isles: aly("isles", 675),
  peaks: aly("peaks", 675),
  euro: aly("euro", 800),
  nostalgia: aly("nostalgia", 516),
  kaupunki: etusivu("kaupungit"),
  urheilu: etusivu("urheilu"),
  luonto: etusivu("luonto"),
  elokuvat: etusivu("elokuvat"),
};

export const teemaKuva = (avain: string | null | undefined): TeemaKuva | null => (avain ? KUVAT[avain] ?? null : null);
