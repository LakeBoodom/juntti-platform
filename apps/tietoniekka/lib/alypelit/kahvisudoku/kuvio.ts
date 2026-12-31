// KAHVISUDOKUN KORTTILAUTA (Claude Design 30.12.2026): sama lauta pelipromossa ja jakokuvassa. Laudalla on yksi valittu ruutu,
// jonka vastausta ei näytetä. o = pelaajan numero, v = varjostettu (valitun rivi, sarake ja lohko), s = valittu.
export type Kuvioruutu = { d: string; o?: true; v?: true; s?: true };
const RIVIT = ["4 . 6 .v 2 .", ". 2 . 4ov . 6", "1v 6ov 4v s 5v 3ov", ". 5 . 1v .v .v", "6 . 1o .v 3 .", ". 3 . 6v . 1"];
export const KUVIO: Kuvioruutu[] = RIVIT.flatMap((r) => r.split(" ").map((x) => ({
  d: /\d/.test(x) ? x[0] : "", ...(x.includes("o") ? { o: true as const } : {}), ...(x.includes("v") ? { v: true as const } : {}), ...(x === "s" ? { s: true as const } : {}),
})));
const RATKAISU = "416325325416164253253164641532532641";
export const VALMIS_KUVIO: Kuvioruutu[] = KUVIO.map(({ d, o }, i) => ({ d: RATKAISU[i], ...(!d || o ? { o: true as const } : {}) }));

/** Kahvikuppi-u: viivat 58 × 68 -alueella. */
export const KUPPI_U = { hoyry: "M15 14c-4-4 4-7 0-12M29 14c-4-4 4-7 0-12", kahvi: "M17 28h10v18a5 5 0 0 1-10 0z", kuppi: "M10 20v26a12 12 0 0 0 24 0V20", korva: "M41 28h4a7 7 0 0 1 0 14h-4" };
