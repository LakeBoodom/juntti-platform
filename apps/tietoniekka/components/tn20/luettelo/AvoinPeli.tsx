"use client";
// AVOIN PELI luettelosivulla (Heikki 2.1.2027, CC-brief 2): sama tehtävä ja sama vastaus kuin tuloksen seuraavassa pelissä
// (jatko/Tehtavat.tsx), pelin omalla värillä ilman limeä. Vastaus on linkki peliin, ja peli alkaa sen paljastuksesta.
import type { CSSProperties, ReactNode } from "react";
import { LaiskatKuvat, TehtavaNakyma } from "@/components/tn20/jatko/Tehtavat";
import "@/components/tn20/jatko/seuraava.css";
import type { Ehdokas, Savy } from "@/lib/seuraavapeli/tyypit";
import OmaTulos, { type OmaPeli } from "./OmaTulos";

const eiMitaan = () => {};

export type AvoinAihe = { avain: string; nimi: string; href: string; ehdokas: Ehdokas; vari?: string };

export default function AvoinPeli({ peli, savy, aihe, entry, yla, leima, tyhja = "Ei vielä pelattu" }: {
  peli: OmaPeli;
  savy: Savy;
  aihe: AvoinAihe;
  /** Mittauksen lähde ("kumpi:auki:jalkapallo"). */
  entry: string;
  /** Sivun yläosan kortti: isompi, ja kuvat ladataan heti. */
  yla?: boolean;
  /** Oman tuloksen tilalla: päivä ja laskuri tai päivän tulos. */
  leima?: ReactNode;
  /** Oman tuloksen paikalla, kun aihetta ei ole pelattu. */
  tyhja?: string;
}) {
  const { ehdokas: e, vari } = aihe, Taso = yla ? "h2" : "h3";
  /* Ryhmässä Kumpi? ja Järjestä ovat tiiviitä ilman kuvia (hyväksytty malli); Yhdistän ja kuvavisan kuvat ovat osa tehtävää. */
  const kuvitta = !yla && (e.tehtava.laji === "kumpi" || e.tehtava.laji === "rivi");
  return (
    <section className="sp lu-auki" data-savy={savy} data-yla={yla || undefined} data-kuvitta={kuvitta || undefined} data-tn-entry={entry} aria-label={aihe.nimi} style={vari ? ({ "--lu-vari": vari } as CSSProperties) : undefined}>
      <div className="sp-kortti" data-auki>
        <div className="lu-auki-yla"><Taso><a href={aihe.href}>{aihe.nimi}</a></Taso>{leima ?? <OmaTulos peli={peli} aihe={aihe.avain} tyhja={tyhja} />}</div>
        <LaiskatKuvat.Provider value={!yla}><TehtavaNakyma t={e.tehtava} href={e.href} kuvat={!kuvitta} onLahto={eiMitaan} /></LaiskatKuvat.Provider>
      </div>
    </section>
  );
}
