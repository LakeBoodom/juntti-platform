"use client";
// ÄLYPELIT — modaalinen ikkuna (Älypassi, aiheen ja tason valinta). Natiivi <dialog>: fokus ja Esc selaimelta.
import { useEffect, useRef, type ReactNode } from "react";

export default function AlyDialogi({ auki, sulje, otsikko, ala, children }: { auki: boolean; sulje: () => void; otsikko: string; ala?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (auki && !d.open) {
      try { d.showModal(); } catch { d.setAttribute("open", ""); }
    } else if (!auki && d.open) d.close();
  }, [auki]);
  return (
    <dialog ref={ref} className="aly-dialogi" onClose={sulje} aria-labelledby="aly-dialogi-h" onClick={(e) => { if (e.target === e.currentTarget) sulje(); }}>
      <button type="button" className="aly-toissijainen aly-sulje" onClick={sulje}>Sulje ×</button>
      {ala && <p className="aly-merkki">{ala}</p>}
      <h2 id="aly-dialogi-h">{otsikko}</h2>
      {children}
    </dialog>
  );
}
