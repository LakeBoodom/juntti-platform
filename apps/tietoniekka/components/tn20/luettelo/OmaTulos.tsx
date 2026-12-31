"use client";
// OMA PARAS TULOS luettelon kortilla: mitali ja parit (Kumpi? ja Yhdistä) tai suurin potti (Tupla tai kuitti) luetaan selaimen muistista, joten sivu pysyy välimuistissa.
import { useEffect, useState } from "react";
import { MITALIVARIT, mitaliTaso, tulosTeksti } from "@/lib/kumpi15/mitalit";
import { lueEnnatykset } from "@/lib/kumpi15/tallennus";

/** Tupla tai kuitin ennätys on tallessa sarjoittain (TuplaClient: tk-tupla-<aihe>-<siemen>): aiheen paras on niistä suurin. */
function tuplanParas(aihe: string): number | undefined {
  try {
    const luvut = Object.keys(localStorage).filter((k) => k.startsWith(`tk-tupla-${aihe}-`)).map((k) => Number(localStorage.getItem(k)) || 0);
    return Math.max(0, ...luvut) || undefined;
  } catch { return undefined; }
}

export default function OmaTulos({ peli, aihe }: { peli: "kumpi" | "yhdista" | "tupla"; aihe: string }) {
  const [n, setN] = useState<number>();
  useEffect(() => {
    const lue = () => setN(peli === "tupla" ? tuplanParas(aihe) : lueEnnatykset(peli)[aihe]);
    lue();
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, [peli, aihe]);
  if (n === undefined) return null;
  if (peli === "tupla") return <span className="lu-tulos">Paras {n}</span>;
  const t = mitaliTaso(n);
  return <span className="lu-tulos">{t !== -1 && <i aria-hidden="true" style={{ background: MITALIVARIT[t] }} />}{tulosTeksti(n)}</span>;
}
