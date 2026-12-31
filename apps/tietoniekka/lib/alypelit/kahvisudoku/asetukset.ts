// KAHVISUDOKU — kaikki, mitä pelistä voi hioa koskematta koodiin: nimi, osoite, tunnusväri, korttien tekstit, koot ja tasot.
// Tavallinen moduuli: kelpaa selaimeen.
export type SudokuKoko = 6 | 9;
export type SudokuTaso = "helppo" | "keskitaso" | "vaikea";

export const KAHVISUDOKU = {
  /** Osoitteen loppuosa, Älypassin avain ja mittauksen tunniste. */
  slug: "kahvisudoku",
  nimi: "Kahvisudoku",
  /** Tuotannossa näkyvissä tästä päivästä alkaen (Suomen aika), jotta Älypassin koko ei muutu kesken päivän. */
  alku: "2027-01-01",
  vari: "#c79f74",
  lause: "Kahvitauon mittainen sudoku joka päivä. Vihje perustelee jokaisen siirron.",
  pitka: "Pieni sudoku kahvitauolle, iso pidempään hetkeen. Jos jäät jumiin, vihje kertoo, miksi numero kuuluu ruutuun.",
  kehote: { pelaamatta: "Ratkaise sudoku", kesken: "Jatka", tehty: "Arvo uusi sudoku" },
  hakuotsikko: "Kahvisudoku – ilmainen sudoku joka päivä | Tietoniekka",
  hakukuvaus: "Ratkaise päivän sudoku: pieni 6 × 6 kahvitauolle tai iso 9 × 9, kolme vaikeustasoa. Vihje perustelee jokaisen siirron.",
  jako: { yla: "Uusi sudoku joka päivä", ala: "Vihje perustelee jokaisen siirron." },
} as const;

/** Kahvinimi ja sen alla aina selkokielinen nimi. */
export const SUDOKU_KOOT: { id: SudokuKoko; kahvi: string; selko: string }[] = [
  { id: 6, kahvi: "Pieni kuppi", selko: "6 × 6" },
  { id: 9, kahvi: "Iso kuppi", selko: "9 × 9" },
];
export const SUDOKU_TASOT: { id: SudokuTaso; kahvi: string; selko: string }[] = [
  { id: "helppo", kahvi: "Vaalea paahto", selko: "helppo" },
  { id: "keskitaso", kahvi: "Keskipaahto", selko: "keskitaso" },
  { id: "vaikea", kahvi: "Tumma paahto", selko: "vaikea" },
];
export const sudokuKoko = (k: SudokuKoko) => SUDOKU_KOOT.find((x) => x.id === k)!;
export const sudokuTaso = (t: SudokuTaso) => SUDOKU_TASOT.find((x) => x.id === t)!;
