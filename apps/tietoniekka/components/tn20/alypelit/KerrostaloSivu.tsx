"use client";
// KERROSTALOKYTTÄÄJÄN PELISIVU: tason vaihto ja uusi kortteli ilman sivulatausta. Ensimmäisellä kerralla Helppo, sen jälkeen
// viimeksi pelattu taso (localStorage). Osoitteessa annettu taso tai jaettu kortteli (kiintea) voittaa muistin.
import { useEffect, useState } from "react";
import { onSokkeloTaso } from "@/lib/alypelit/pelit";
import { kerrostaloTehtava, paivanSiemen, type KerrostaloTaso, type KerrostaloTehtava } from "@/lib/alypelit/kerrostalo/peli";
import AlyPeliClient, { type AlyPeliProps } from "./AlyPeliClient";

const TASO = "tn-kerrostalo-taso";
const tallenna = (x: KerrostaloTaso) => { try { localStorage.setItem(TASO, x); } catch { /* ei muistia */ } };

export default function KerrostaloSivu({ t: alku, paiva, kiintea, ...p }: Omit<AlyPeliProps, "t" | "kerrostalo"> & { t: KerrostaloTehtava; paiva: string; kiintea: boolean }) {
  const [t, setT] = useState(alku);
  const [odota, setOdota] = useState(true);
  const [kierros, setKierros] = useState(0);
  const [uusiKortteli, setUusiKortteli] = useState(false);
  const vaihda = (x: KerrostaloTehtava) => { setT(x); setKierros((k) => k + 1); window.scrollTo(0, 0); };
  useEffect(() => {
    if (!kiintea) {
      let taso: string | null = null;
      try { taso = localStorage.getItem(TASO); } catch { /* ei muistia */ }
      if (onSokkeloTaso(taso) && taso !== alku.taso) setT(kerrostaloTehtava(taso, paivanSiemen(paiva, taso), paiva));
    }
    setOdota(false);
  }, [alku.taso, kiintea, paiva]);
  return (
    <AlyPeliClient
      key={`${t.tunniste}:${kierros}`} {...p} t={t} linkkiVirhe={p.linkkiVirhe && !kierros}
      kerrostalo={{
        odota, jatkoa: kierros > 0, uusiKortteli,
        onTaso: (x) => { tallenna(x); vaihda(kerrostaloTehtava(x, paivanSiemen(paiva, x), paiva)); },
        onUusi: () => { tallenna(t.taso); setUusiKortteli(true); vaihda(kerrostaloTehtava(t.taso, Math.floor(Math.random() * 0x7fffffff), null)); },
      }}
    />
  );
}
