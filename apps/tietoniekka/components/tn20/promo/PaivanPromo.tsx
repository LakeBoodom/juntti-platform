"use client";
// PÄIVÄN PELIN PROMO: sama pelipromo, jonka tila luetaan selaimen Älypassista. Palvelin näyttää pelaamattoman kortin, joten
// sivu pysyy välimuistissa. Tehdyn pelin kehote arpoo joka kerralla uuden tehtävän.
import { useEffect, useState, type ComponentProps } from "react";
import { ALYPASSI_TAPAHTUMA, onPelattuTanaan } from "@/lib/alypelit/passi";
import Pelipromo from "./Pelipromo";

type Props = Omit<ComponentProps<typeof Pelipromo>, "tila">;

export default function PaivanPromo({ promo, ...muut }: Props) {
  const [arpa, setArpa] = useState<string | null>(null);
  const peli = promo.paivan?.peli;
  useEffect(() => {
    if (!peli) return;
    const lue = () => setArpa(onPelattuTanaan(peli) ? Math.random().toString(36).slice(2, 8) : null);
    lue();
    window.addEventListener(ALYPASSI_TAPAHTUMA, lue);
    window.addEventListener("pageshow", lue);
    return () => { window.removeEventListener(ALYPASSI_TAPAHTUMA, lue); window.removeEventListener("pageshow", lue); };
  }, [peli]);
  if (!arpa || !promo.paivan) return <Pelipromo promo={promo} {...muut} />;
  const { uusi } = promo.paivan;
  return <Pelipromo promo={{ ...promo, paivan: { ...promo.paivan, uusi: { ...uusi, href: `${uusi.href}&k=${arpa}` } } }} tila="tehty" {...muut} />;
}
