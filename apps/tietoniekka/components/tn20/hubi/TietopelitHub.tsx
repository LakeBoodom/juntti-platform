"use client";
// TIETOPELIT-HUBIN SELAINOSA: päivän tietopulma herossa (Heikki 1.1.2027: sama rakenne kuin Älypeleissä, ei valokuvaa). Palvelin piirtää
// pelaamattoman tilan, joten sivu pysyy välimuistissa. Tietopulmilla ei ole passia, tasoja eikä keskeneräistä tilaa.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import KuvaAlue from "@/components/tn20/promo/KuvaAlue";
import "@/components/tn20/promo/pelipromo.css";
import "@/components/tn20/promo/pelipromo-hubit.css";
import { helsinginPaiva } from "@/lib/aika";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { alyHref } from "@/lib/alypelit/pelit";
import { alypelinTila, seuraaAlypeleja } from "@/lib/alypelit/tila";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { PromoKuva } from "@/lib/promo/tyypit";
import Nostokortti from "./Nostokortti";

export default function TietopelitHub({ paiva, paivaTeksti, nosto, pelit, muut }: {
  paiva: string; paivaTeksti: string;
  nosto: { peli: AlyPeli; nimi: string; kehote: string; kuva: PromoKuva };
  /** Kaikki päivän tietopulmat. */
  pelit: AlyPeli[];
  /** Muiden tietopulmien osion ankkuri. */
  muut: string;
}) {
  const router = useRouter();
  const [tehdyt, setTehdyt] = useState<AlyPeli[]>([]);
  const { peli } = nosto;
  const lista = pelit.join();

  useEffect(() => {
    kirjaaAly("nosto_naytto", { peli, lahde: "hubi" });
    const lopeta = seuraaAlypeleja(() => setTehdyt((lista.split(",") as AlyPeli[]).filter((p) => alypelinTila(p, paiva) === "tehty")));
    const tarkista = () => { if (!document.hidden && helsinginPaiva().iso !== paiva) router.refresh(); };
    document.addEventListener("visibilitychange", tarkista);
    window.addEventListener("pageshow", tarkista);
    const ajastin = window.setInterval(tarkista, 60_000);
    return () => {
      lopeta();
      window.clearInterval(ajastin);
      document.removeEventListener("visibilitychange", tarkista);
      window.removeEventListener("pageshow", tarkista);
    };
  }, [paiva, router, peli, lista]);

  const tehty = tehdyt.includes(peli);
  return (
    <>
      <div className="hb-tila"><span>{paivaTeksti} · {tehdyt.length}/{pelit.length} pelattu</span></div>
      <Nostokortti
        peli={peli} nimi={nosto.nimi} merkki="Päivän tietopulma" tila={tehty ? "tehty" : null}
        nappi={tehty ? "Muut tietopulmat" : nosto.kehote === nosto.nimi ? "Pelaa" : nosto.kehote}
        href={tehty ? `#${muut}` : alyHref(peli, { pv: paiva, l: "nosto" })}
        avaa={() => { if (!tehty) kirjaaAly("nosto_avaus", { peli, lahde: "nosto" }); }}
        kuva={<KuvaAlue kuva={nosto.kuva} />}
      />
    </>
  );
}
