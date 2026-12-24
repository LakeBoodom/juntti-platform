"use client";
// Visasivun päivittyvä banneri (Heikki 24.12.2026): Sääniekan ja Kelikameran uusin kierros haetaan, kun banneri lähestyy
// näkymää. Paikka on varattu, joten sivu ei hypi. Jos kierrosta ei saada, tilalla on Kerrostalokyttääjä.
import { useEffect, useRef, useState } from "react";
import { helsinginPaiva } from "@/lib/aika";
import type { KkNosto } from "@/lib/kelikamera/data";
import KerrostaloBanneri from "@/components/tn20/alypelit/kerrostalo/KerrostaloBanneri";
import KelikameraNosto from "@/components/tn20/etusivu5/KelikameraNosto";
import SaaniekkaKortti, { type SaaKorttiData } from "@/components/tn20/etusivu5/SaaniekkaKortti";

type Tila = { saaniekka: SaaKorttiData } | { kelikamera: KkNosto } | "ei" | null;

export default function TuoreBanneri({ peli, lahde }: { peli: "saaniekka" | "kelikamera" | "kerrostalokyttaaja"; lahde: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tila, setTila] = useState<Tila>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      if (peli === "kerrostalokyttaaja") return setTila("ei");
      fetch(`/api/visasivu/pelibanneri?peli=${peli}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((d) => setTila(peli === "saaniekka" ? { saaniekka: d as SaaKorttiData } : { kelikamera: d as KkNosto }))
        .catch(() => setTila("ei"));
    }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [peli]);
  return (
    <div ref={ref} className="tn-vp-paikka" data-peli={peli} data-tyhja={tila ? undefined : ""}>
      {tila === "ei" ? <KerrostaloBanneri paiva={helsinginPaiva().iso} entry={`${lahde}:kerrostalokyttaaja`} />
        : tila && "saaniekka" in tila ? <SaaniekkaKortti {...tila.saaniekka} entry={`${lahde}:saaniekka`} />
        : tila ? <KelikameraNosto {...tila.kelikamera} entry={`${lahde}:kelikamera`} /> : null}
    </div>
  );
}
