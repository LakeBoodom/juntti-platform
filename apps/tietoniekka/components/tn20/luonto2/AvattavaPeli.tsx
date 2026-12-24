"use client";
// LUONTO — peli, jolla ei ole omaa sivua (Liian läheltä!, Eläinsprintti, megavisa): tavallinen pelikortti, joka avautuu
// pelattavaksi samassa ruudukossa koko rivin levyisenä (Heikki 24.12.2026: ei upotettuja pelejä valmiiksi auki).
import { useEffect, useRef, useState, type ReactNode } from "react";

export default function AvattavaPeli({ id, kortti, children }: { id?: string; kortti: ReactNode; children: ReactNode }) {
  const [auki, setAuki] = useState(false);
  const juuri = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!auki) return;
    juuri.current?.scrollIntoView({ block: "start" });
    juuri.current?.focus({ preventScroll: true });
  }, [auki]);
  if (!auki) return <button type="button" className="rk-a" id={id} onClick={() => setAuki(true)}>{kortti}</button>;
  return <div ref={juuri} className="ln-avattu" id={id} tabIndex={-1}>{children}</div>;
}
