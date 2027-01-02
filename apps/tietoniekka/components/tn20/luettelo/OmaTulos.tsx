"use client";
// OMA TULOS luettelon korteissa: mitali ja parit (Kumpi? ja Yhdistä), suurin potti (Tupla tai kuitti), paras rivi (Järjestä) tai tieto
// pelaamisesta (kuvavisat). Luetaan selaimen muistista, joten sivu pysyy välimuistissa. Merkin paikka on varattu, joten mikään ei siirry.
import { useLayoutEffect, useState } from "react";
import { lueRiviennatys } from "@/lib/jarjesta/ennatys";
import { MITALIVARIT, mitaliTaso, tulosTeksti } from "@/lib/kumpi15/mitalit";
import { lueEnnatykset } from "@/lib/kumpi15/tallennus";
import { luePelatut } from "@/lib/pelatutPelit";

export type OmaPeli = "kumpi" | "yhdista" | "tupla" | "jarjesta" | "kuvavisa";
type Tulos = { teksti: string; mitali?: string };

/** Tupla tai kuitin ennätys on tallessa sarjoittain (TuplaClient: tk-tupla-<aihe>-<siemen>): aiheen paras on niistä suurin. */
function tuplanParas(aihe: string): number | undefined {
  try {
    const luvut = Object.keys(localStorage).filter((k) => k.startsWith(`tk-tupla-${aihe}-`)).map((k) => Number(localStorage.getItem(k)) || 0);
    return Math.max(0, ...luvut) || undefined;
  } catch { return undefined; }
}

function lueTulos(peli: OmaPeli, aihe: string): Tulos | null {
  const pelatut = luePelatut();
  /* Järjestän henkilöpakat ovat historiassa kategorian nimellä (lib/jarjesta/rivipeli.ts). */
  const nimet = [`${peli}:${aihe}`, ...(peli === "jarjesta" ? [aihe === "tunnetut-suomalaiset" ? "ikajarjestys:suomalaiset" : `ikajarjestys:suomalaiset:${aihe}`] : [])];
  const pelattu = nimet.some((n) => pelatut.has(n)) ? { teksti: "Pelattu" } : null;
  if (peli === "kuvavisa") return pelattu;
  if (peli === "tupla") { const n = tuplanParas(aihe); return n ? { teksti: `Paras ${n}` } : pelattu; }
  if (peli === "jarjesta") { const r = lueRiviennatys(aihe); return r ? { teksti: `Paras ${r}` } : pelattu; }
  const n = lueEnnatykset(peli)[aihe];
  if (n === undefined) return pelattu;
  const t = mitaliTaso(n);
  return { teksti: tulosTeksti(n).replace(" · ", " "), mitali: t === -1 ? undefined : MITALIVARIT[t] };
}

export default function OmaTulos({ peli, aihe, tyhja }: { peli: OmaPeli; aihe: string; /** Teksti, kun aihetta ei ole pelattu. */ tyhja?: string }) {
  const [tulos, setTulos] = useState<Tulos | null>(null);
  useLayoutEffect(() => {
    const lue = () => setTulos(lueTulos(peli, aihe));
    lue();
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, [peli, aihe]);
  if (!tulos) return tyhja ? <span className="lu-tulos" data-tyhja>{tyhja}</span> : null;
  return <span className="lu-tulos">{tulos.mitali && <i aria-hidden="true" style={{ background: tulos.mitali }} />}{tulos.teksti}</span>;
}
