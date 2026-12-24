"use client";
// KOKOELMARUNKO 3 — tunnusosa aikajana: vieritettävä sirunauha aikakausiosioiden yläpuolella. Siru vie osioon, nykyisen
// osion siru korostuu, ja nauha pysyy ruudun yläreunassa niin kauan kuin aikakausiosioita on näkyvissä (CSS sticky tämän
// kääreen sisällä). Sivuston yläpalkki vierii sivun mukana pois, joten nauha ei jätä sille tilaa.
import { useEffect, useRef, useState, type ReactNode } from "react";

export type Siru = { slug: string; nimi: string; vuodet: string };

/** Osio on nykyinen, kun sen otsikko on näin lähellä nauhan alareunaa (sirun napautus jättää väliä 12 px). */
const RAJA = 40;

export default function Aikajana({ sirut, nimi = "Aikakaudet", entry, children }: { sirut: Siru[]; nimi?: string; entry: string; children: ReactNode }) {
  const nauha = useRef<HTMLElement>(null);
  const [nykyinen, setNykyinen] = useState(sirut[0].slug);

  useEffect(() => {
    let pyynto = 0;
    const paivita = () => {
      pyynto = 0;
      const raja = (nauha.current?.getBoundingClientRect().bottom ?? 0) + RAJA;
      const ohitetut = sirut.filter((s) => (document.getElementById(`osio-${s.slug}`)?.getBoundingClientRect().top ?? Infinity) <= raja);
      setNykyinen((ohitetut.at(-1) ?? sirut[0]).slug);
    };
    const vieritys = () => { pyynto ||= requestAnimationFrame(paivita); };
    paivita();
    window.addEventListener("scroll", vieritys, { passive: true });
    window.addEventListener("resize", vieritys);
    return () => {
      cancelAnimationFrame(pyynto);
      window.removeEventListener("scroll", vieritys);
      window.removeEventListener("resize", vieritys);
    };
  }, [sirut]);

  /* Nykyinen siru keskelle nauhaa. Vain nauha vierii, sivu ei liiku. */
  useEffect(() => {
    const n = nauha.current;
    const siru = n?.querySelector<HTMLElement>("[aria-current]");
    if (!n || !siru) return;
    n.scrollTo({
      left: siru.offsetLeft - (n.clientWidth - siru.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [nykyinen]);

  return (
    <div className="kr3-aikakaudet">
      <nav ref={nauha} className="kr3-aikajana" aria-label={nimi} data-tn-entry={entry}>
        {sirut.map((s) => (
          <a
            key={s.slug}
            className="kr3-siru"
            href={`#osio-${s.slug}`}
            aria-current={s.slug === nykyinen || undefined}
            /* Sirusta avatun osion visat kirjautuvat aikajanan ansioksi: pelkkä sirun napautus ei aloita peliä. */
            onClick={() => document.getElementById(`osio-${s.slug}`)?.setAttribute("data-tn-entry", entry)}
          >
            <span className="kr3-siru-vuodet">{s.vuodet}</span>
            <span>{s.nimi}</span>
          </a>
        ))}
      </nav>
      {children}
    </div>
  );
}
