// VIIKON KUVAVISAN KUVA-ALUE: hubin hero ja hubibanneri.
import type { KuvaSovitus } from "@/lib/kuvavisat2026";
import "./viikonkuvat.css";

export type ViikonKuva = { src: string; sovitus: KuvaSovitus };

/** Viikon kuvavisan kuva: neljä kuvaa, jotka eivät ole viikon visassa. */
export default function ViikonKuvat({ kuvat }: { kuvat: ViikonKuva[] }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <span className="hb-viikko">{kuvat.map((k) => <img key={k.src} src={k.src} alt="" width={120} height={120} data-sovitus={k.sovitus} />)}<b>?</b></span>
  );
}
