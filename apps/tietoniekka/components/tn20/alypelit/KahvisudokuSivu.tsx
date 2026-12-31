"use client";
// KAHVISUDOKUN PELISIVU: koon ja tason vaihto sekä uusi sudoku ilman sivulatausta. Uusi pelaaja aloittaa pienestä kupista ja
// vaaleasta paahdosta, muut viimeksi pelaamastaan. Osoitteen koko ja taso tai jaettu sudoku (kiintea) voittaa muistin.
import { useEffect, useState } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { paivanSudoku, sudokuTehtava, type KahvisudokuTehtava } from "@/lib/alypelit/kahvisudoku/peli";
import type { SudokuKoko, SudokuTaso } from "@/lib/alypelit/kahvisudoku/asetukset";
import { muistaValinta, viimeksiPelattu } from "@/lib/alypelit/kahvisudoku/tallenne";
import AlyPeliClient, { type AlyPeliProps } from "./AlyPeliClient";

const arvottu = (koko: SudokuKoko, taso: SudokuTaso) => sudokuTehtava(koko, taso, Math.floor(Math.random() * 0x7fffffff), null);

export default function KahvisudokuSivu({ t: alku, kiintea, uusi, ...p }: Omit<AlyPeliProps, "t" | "kerrostalo" | "kahvisudoku"> & { t: KahvisudokuTehtava; kiintea: boolean; /** Pelikortin "Arvo uusi sudoku": uusi sudoku viimeksi pelatulla koolla ja tasolla. */ uusi?: boolean }) {
  const [t, setT] = useState(alku);
  const [odota, setOdota] = useState(true);
  const [kierros, setKierros] = useState(0);
  const vaihda = (x: KahvisudokuTehtava) => { muistaValinta(x.koko, x.taso); setT(x); setKierros((k) => k + 1); window.scrollTo(0, 0); };
  useEffect(() => {
    if (uusi) {
      const v = viimeksiPelattu();
      const x = arvottu(v.koko, v.taso);
      setT(x);
      /* Sivun päivitys pitää saman sudokun eikä arvo taas uutta. */
      const u = new URL(window.location.href);
      u.searchParams.delete("uusi");
      u.searchParams.set("t", x.tunniste);
      window.history.replaceState(window.history.state, "", u);
    } else if (!kiintea && alku.paiva) {
      const v = viimeksiPelattu();
      if (v.koko !== alku.koko || v.taso !== alku.taso) setT(paivanSudoku(alku.paiva, v.koko, v.taso));
    }
    setOdota(false);
  }, [alku.koko, alku.taso, alku.paiva, kiintea, uusi]);
  return (
    <AlyPeliClient
      key={`${t.tunniste}:${kierros}`} {...p} t={t} linkkiVirhe={p.linkkiVirhe && !kierros}
      kahvisudoku={{
        odota, jatkoa: kierros > 0, uusi: kierros > 0 && !t.paiva,
        onValinta: (koko, taso) => vaihda(paivanSudoku(helsinginPaiva().iso, koko, taso)),
        onUusi: () => vaihda(arvottu(t.koko, t.taso)),
      }}
    />
  );
}
