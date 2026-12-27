"use client";
import { useEffect, useRef, useState } from "react";

/** Tosi, kun elementti on tulossa näkyviin (600 px ennen). Lohkon haut, kuvat ja laudan arvonta odottavat sitä. */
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
