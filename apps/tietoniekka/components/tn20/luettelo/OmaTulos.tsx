"use client";
// OMA PARAS TULOS luettelon rivillä (Kumpi? ja Yhdistä): mitali ja parit luetaan selaimen muistista, joten sivu pysyy välimuistissa.
import { useEffect, useState } from "react";
import { MITALIVARIT, mitaliTaso, tulosTeksti } from "@/lib/kumpi15/mitalit";
import { lueEnnatykset } from "@/lib/kumpi15/tallennus";

export default function OmaTulos({ peli, aihe }: { peli: "kumpi" | "yhdista"; aihe: string }) {
  const [n, setN] = useState<number>();
  useEffect(() => {
    const lue = () => setN(lueEnnatykset(peli)[aihe]);
    lue();
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, [peli, aihe]);
  if (n === undefined) return null;
  const t = mitaliTaso(n);
  return <span className="lu-tulos">{t !== -1 && <i aria-hidden="true" style={{ background: MITALIVARIT[t] }} />}{tulosTeksti(n)}</span>;
}
