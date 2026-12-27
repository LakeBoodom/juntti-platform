"use client";
import { useEffect, useRef, useState } from "react";

/** Tosi, kun elementti on tulossa näkyviin (600 px ennen). Kuvat ja laudan arvonta odottavat sitä. */
export function useLahella<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [lahella, setLahella] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || lahella) return;
    if (typeof IntersectionObserver === "undefined") return setLahella(true);
    const io = new IntersectionObserver((r) => { if (r.some((x) => x.isIntersecting)) setLahella(true); }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [lahella]);
  return [ref, lahella] as const;
}

/** Tosi puhelimen leveydellä (alle 768 px, sama raja kuin visa3.css:ssä). Palvelimella ja ensimmäisessä piirrossa epätosi. */
export function useKapea() {
  const [kapea, setKapea] = useState(false);
  useEffect(() => {
    const m = matchMedia("(max-width: 767.98px)");
    const lue = () => setKapea(m.matches);
    lue();
    m.addEventListener("change", lue);
    return () => m.removeEventListener("change", lue);
  }, []);
  return kapea;
}
