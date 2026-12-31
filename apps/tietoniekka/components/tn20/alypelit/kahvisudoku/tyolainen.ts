// Ison vaikean sudokun arvonta taustasäikeessä (arvo.ts).
import { teeSudoku, type SudokuKoko, type SudokuTaso } from "@/lib/alypelit/kahvisudoku/peli";

self.onmessage = (e: MessageEvent<{ koko: SudokuKoko; taso: SudokuTaso; siemen: number }>) => {
  (self as unknown as { postMessage: (x: unknown) => void }).postMessage(teeSudoku(e.data.koko, e.data.taso, e.data.siemen));
};
