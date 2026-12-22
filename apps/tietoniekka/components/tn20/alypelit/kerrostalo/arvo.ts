// Laudan arvonta taustasäikeessä; jos säiettä ei saada (vanha selain, estetty), sama laskenta pääsäikeessä.
import { teeLauta, type KerrostaloTaso, type Lauta } from "@/lib/alypelit/kerrostalo/peli";

export function arvoLauta(taso: KerrostaloTaso, siemen: number, valmis: (p: Lauta | null) => void): () => void {
  let saie: Worker | null = null;
  let peruttu = false;
  const tassa = () => { saie?.terminate(); if (!peruttu) valmis(teeLauta(taso, siemen)); };
  try {
    saie = new Worker(new URL("./tyolainen.ts", import.meta.url));
    saie.onmessage = (e: MessageEvent<Lauta | null>) => { saie?.terminate(); if (!peruttu) valmis(e.data); };
    saie.onerror = tassa;
    saie.postMessage({ taso, siemen });
  } catch {
    tassa();
  }
  return () => { peruttu = true; saie?.terminate(); };
}
