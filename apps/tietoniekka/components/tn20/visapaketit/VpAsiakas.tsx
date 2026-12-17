"use client";
// Pakettisivun selainosa: pilotin mittaus (nayta, vastaus_auki, pelaa). Aikuiset/Lapset-valitsin on 1.11.2026 alkaen
// tavallinen linkkipari (lastenversio omassa osoitteessa /visapaketti/<slug>/lapset), joten selainlogiikkaa ei tarvita.
import { useEffect } from "react";
import { kirjaaVp } from "@/lib/vpTapahtuma";
import { merkitsePeliPelatuksi } from "@/lib/pelatutPelit";

export default function VpAsiakas({ packId, pelattuAvain, mittaa }: { packId: string; pelattuAvain: string; mittaa: boolean }) {
  useEffect(() => {
    const juuri = document.querySelector<HTMLElement>("[data-vp]");
    if (!juuri) return;
    if (mittaa) kirjaaVp(packId, "nayta");
    const vastauksia = juuri.querySelectorAll("details[data-q]").length;

    const avatut = new Set<string>();
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (!(d instanceof HTMLDetailsElement) || !d.open || !d.dataset.q || avatut.has(d.dataset.q)) return;
      avatut.add(d.dataset.q);
      if (mittaa) kirjaaVp(packId, "vastaus_auki");
      /* Pakettisivulta luettu visa: puolet vastauksista avattu = pelattu (Joulun haaste). */
      if (avatut.size * 2 >= vastauksia) merkitsePeliPelatuksi(pelattuAvain);
    };
    juuri.addEventListener("toggle", onToggle, true);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a");
      if (mittaa && a?.dataset.vpPelaa !== undefined) kirjaaVp(packId, "pelaa");
    };
    juuri.addEventListener("click", onClick);
    return () => {
      juuri.removeEventListener("toggle", onToggle, true);
      juuri.removeEventListener("click", onClick);
    };
  }, [packId, pelattuAvain, mittaa]);
  return null;
}
