"use client";
// JÄRJESTÄ — pelilauta. PELINÄKYMÄ 1.5 (Heikki 15.12.2026): sama runko kuin muissa peleissä (components/tn20/peli15):
// aihe ja kuva → otsikko kertoo perusteen ja suunnan → ↑ yläpää, rivit, ↓ alapää → Lukitse rivi. Kaksi riviä vaihdetaan
// napauttamalla tai kahvasta raahaamalla; näppäimistö toimii (ReorderableChainList). Mobiilissa Lukitse rivi pysyy
// alareunassa. Lukituksen jälkeen sama lauta näyttää tuloksen (RevealSequencer).
import { useRef, type ReactNode } from "react";
import { ReorderableChainList } from "@/components/tn20/ReorderableChainList";
import type { RankingCardPerson } from "@/components/tn20/RankingCard";
import { VAIHTO_OHJE } from "@/lib/jarjesta/rivi";
import { KaveriRivi } from "@/components/tn20/kaveri/Kaveri";
import type { KaverinTulos } from "@/lib/kaveri";
import { PeliAlue, PeliMedia, PeliKysymys } from "@/components/tn20/peli15/Peli15";

/** Laudan kiinteät osat: samat järjestäessä ja tuloksessa. */
export type RiviLauta = { aihe: string; kuva?: string | null; lause: string; ylin: string; alin?: string };

export default function Korjausrivi<T extends RankingCardPerson>({
  lauta,
  items,
  onReorder,
  onTarkista,
  huomautus,
  kaveri,
}: {
  lauta: RiviLauta;
  items: T[];
  onReorder: (next: T[]) => void;
  onTarkista: () => void;
  huomautus?: ReactNode;
  /** Haastetun polku (v4 §5): kaverin tulos ylimpänä. */
  kaveri?: KaverinTulos | null;
}) {
  const lukittu = useRef(false);
  return (
    <main id="main">
      <PeliAlue laji="rivi">
        <div className="tg-grid">
          <PeliMedia kuva={lauta.kuva ?? null} otsikko={lauta.aihe} />
          <section className="tg-tehtava">
            {kaveri && <KaveriRivi kaveri={kaveri} className="jr-kaveri" />}
            <PeliKysymys avain={lauta.lause}>{lauta.lause}</PeliKysymys>
            <p className="tg-suunta">{VAIHTO_OHJE}</p>
            {huomautus}
            <span className="tg-raja"><span aria-hidden="true">↑ </span>{lauta.ylin}</span>
            <ReorderableChainList items={items} onReorder={onReorder} />
            {lauta.alin && <span className="tg-raja tg-raja--ala"><span aria-hidden="true">↓ </span>{lauta.alin}</span>}
            <div className="tg-tyokalut tg-tyokalut--kiinni">
              <button
                type="button"
                className="tg-toiminto tn-cta-lime"
                onClick={() => {
                  /* Tuplanapautus ei kirjaa pelikertaa kahdesti. */
                  if (lukittu.current) return;
                  lukittu.current = true;
                  onTarkista();
                }}
              >
                Lukitse rivi
              </button>
            </div>
          </section>
        </div>
      </PeliAlue>
    </main>
  );
}
