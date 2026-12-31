// Sudokun arvonta: iso vaikea taustasäikeessä, muut heti (alle 10 ms). Jos säiettä ei saada, sama laskenta pääsäikeessä.
import { raskas, teeSudoku, type KahvisudokuTehtava, type SudokuLauta } from "@/lib/alypelit/kahvisudoku/peli";

export function arvoSudoku({ koko, taso, siemen }: KahvisudokuTehtava, valmis: (p: SudokuLauta) => void): () => void {
  let saie: Worker | null = null;
  let peruttu = false;
  const tassa = () => { saie?.terminate(); if (!peruttu) valmis(teeSudoku(koko, taso, siemen)); };
  if (!raskas(koko, taso)) tassa();
  else try {
    saie = new Worker(new URL("./tyolainen.ts", import.meta.url));
    saie.onmessage = (e: MessageEvent<SudokuLauta>) => { saie?.terminate(); if (!peruttu) valmis(e.data); };
    saie.onerror = tassa;
    saie.postMessage({ koko, taso, siemen });
  } catch {
    tassa();
  }
  return () => { peruttu = true; saie?.terminate(); };
}
