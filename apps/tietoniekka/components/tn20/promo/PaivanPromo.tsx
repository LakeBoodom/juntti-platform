"use client";
// PÄIVÄN PELIN PROMO: sama pelipromo, jonka tila (kesken, tehty) luetaan selaimen muistista. Palvelin näyttää pelaamattoman kortin,
// joten sivu pysyy välimuistissa. Tehdyn pelin kehote arpoo joka kerralla uuden tehtävän, jos peli arpoo.
import { useEffect, useState, type ComponentProps } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { alypelinTila, seuraaAlypeleja } from "@/lib/alypelit/tila";
import type { PromoTila } from "@/lib/promo/tyypit";
import Pelipromo from "./Pelipromo";

type Props = Omit<ComponentProps<typeof Pelipromo>, "tila">;

export default function PaivanPromo({ promo, ...muut }: Props) {
  const [tila, setTila] = useState<{ tila: PromoTila; arpa: string } | null>(null);
  const peli = promo.paivan?.peli;
  useEffect(() => {
    if (!peli) return;
    return seuraaAlypeleja(() => {
      const t = alypelinTila(peli, helsinginPaiva().iso);
      setTila(t && { tila: t, arpa: Math.random().toString(36).slice(2, 8) });
    });
  }, [peli]);
  const uusi = promo.paivan?.uusi;
  if (!tila || !promo.paivan) return <Pelipromo promo={promo} {...muut} />;
  return <Pelipromo promo={uusi ? { ...promo, paivan: { ...promo.paivan, uusi: { ...uusi, href: `${uusi.href}&k=${tila.arpa}` } } } : promo} tila={tila.tila} {...muut} />;
}
