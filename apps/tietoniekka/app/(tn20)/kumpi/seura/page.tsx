// KUMPI? · KOLME ELÄMÄÄ — seuravalinta /kumpi/seura (Jääkiekon sisällä).
import type { Metadata } from "next";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import PeliPalkki from "@/components/tn20/kumpi/PeliPalkki";
import { SEURAT } from "@/lib/kumpi/teemat";
import "@/components/tn20/kumpi/kumpi3.css";

export const metadata: Metadata = {
  title: "Kumpi? Oma seura",
  description: "Valitse Liiga-seura ja pelaa Kumpi? sen pelaajista: 15 paria ja kolme elämää.",
  alternates: { canonical: "/kumpi/seura" },
};

export default function KumpiSeurat() {
  return (
    <PeliKehys iho="tumma" className="k3">
      <div className="k3-runko k3-runko--loppu">
        <PeliPalkki aihe={{ slug: "seura", nimi: "Oma seura", kuvio: "kiekko" }} paivan={false} />
        <main id="main" className="k3-seurat">
          <ul>
            {[...SEURAT].sort((a, b) => a.nimi.localeCompare(b.nimi, "fi")).map((s) => <li key={s.slug}><a href={`/kumpi/seura/${s.slug}`}>{s.nimi}</a></li>)}
          </ul>
        </main>
      </div>
    </PeliKehys>
  );
}
