"use client";
// KOKOELMARUNKO 3 — pelattu-tieto selaimen muistista (sama tn_played_quizzes ja tn_quiz_results kuin muualla sivustolla).
// Yksi lukija koko sivulle; kortit ja osiolaskurit saavat tilan kontekstista. Palvelimen HTML näyttää aina "Pelaa →".
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PELATTU_TAPAHTUMA, luePelatut } from "@/lib/pelatutPelit";
import { lueTulokset, type VisaTulos } from "@/lib/visaTulokset";

type Tila = { pelatut: Set<string>; tulokset: Record<string, VisaTulos> };
const Konteksti = createContext<Tila>({ pelatut: new Set(), tulokset: {} });

export function PelattuTila({ children }: { children: ReactNode }) {
  const [tila, setTila] = useState<Tila>({ pelatut: new Set(), tulokset: {} });
  useEffect(() => {
    const lue = () => setTila({ pelatut: luePelatut(), tulokset: lueTulokset() });
    lue();
    window.addEventListener(PELATTU_TAPAHTUMA, lue);
    window.addEventListener("storage", lue);
    window.addEventListener("pageshow", lue);
    return () => {
      window.removeEventListener(PELATTU_TAPAHTUMA, lue);
      window.removeEventListener("storage", lue);
      window.removeEventListener("pageshow", lue);
    };
  }, []);
  return <Konteksti.Provider value={tila}>{children}</Konteksti.Provider>;
}

/** Kortin kehote: "Pelaa →" tai pelatun visan tulos. */
export function KorttiKehote({ id }: { id: string }) {
  const { pelatut, tulokset } = useContext(Konteksti);
  if (!pelatut.has(id)) return <span className="kr3-go">Pelaa →</span>;
  const t = tulokset[id];
  return (
    <span className="kr3-go kr3-pelattu">
      <span aria-hidden="true">✓ </span>
      {t ? <><span className="kr3-sr">Pelattu, tulos </span>{t.right}/{t.total}</> : "Pelattu"}
    </span>
  );
}

/** "2/12 pelattu", kun osiosta on pelattu vähintään yksi. */
export function OsioLaskuri({ idt }: { idt: string[] }) {
  const { pelatut } = useContext(Konteksti);
  const n = idt.filter((id) => pelatut.has(id)).length;
  return n > 0 ? <span className="kr3-laskuri">{n}/{idt.length} pelattu</span> : null;
}
