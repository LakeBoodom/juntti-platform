// KOKOELMARUNKO 3 — tunnusosa "valitsinruudukko, teksti" (CD kierros 2): vuosikymmenet, joilta Aikamatkassa on pelattavia
// vuosia (kannasta, ei kovakoodattuja lukuja). Valinta vie Aikamatkan vuosikymmensivulle.
import type { CSSProperties } from "react";
import { aikamatkaNakyvissa, vuosikymmen, vuosikymmenPolku, vuosikymmenTiedot } from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";

export default async function Vuosikymmenvalitsin({ alku, loppu, entry }: { alku: number; loppu: number; entry: string }) {
  if (!aikamatkaNakyvissa()) return null;
  const vuodet = await haeVuodet().catch(() => []);
  const kymmenet = [...new Set(vuodet.filter((v) => v.vuosi >= alku && v.vuosi <= loppu).map((v) => vuosikymmen(v.vuosi)))].filter((k) => vuosikymmenTiedot(k));
  if (kymmenet.length < 2) return null;
  /* Yksi rivi kuuteen ruutuun asti, sitä useammat kahdelle tasaiselle riville (ei orporuutua). */
  const sarakkeet = kymmenet.length <= 6 ? kymmenet.length : Math.ceil(kymmenet.length / 2);
  return (
    <nav className="kr3-valitsin" aria-label="Valitse vuosikymmen" data-tn-entry={entry} style={{ "--kr3-sarakkeet": sarakkeet } as CSSProperties}>
      {kymmenet.map((k) => (
        <a key={k} className="kr3-valitsin-ruutu" href={vuosikymmenPolku(k)} aria-label={`${k}-luku`}>
          <b aria-hidden="true">{String(k).slice(2)}</b>
          <span aria-hidden="true">-luku</span>
        </a>
      ))}
    </nav>
  );
}
