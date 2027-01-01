"use client";
// KUVA- JA ÄÄNIVISAT -HUBIN SELAINOSA: viikon kuvavisa herossa päivän pelin paikalla (Heikki 1.1.2027: sama rakenne kuin Älypeleissä).
// Palvelin piirtää pelaamattoman tilan, joten sivu pysyy välimuistissa. Visan voi pelata kerran viikossa.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { helsinginPaiva } from "@/lib/aika";
import type { KuvaSovitus } from "@/lib/kuvavisat2026";
import { lueViikkoTulos, type ViikkoTulos } from "@/lib/viikkovisa";
import Nostokortti from "./Nostokortti";

export type ViikonKuva = { src: string; sovitus: KuvaSovitus };

/** Viikon kuvavisan kuva: neljä kuvaa, jotka eivät ole viikon visassa. */
export const ViikonKuvat = ({ kuvat }: { kuvat: ViikonKuva[] }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="hb-viikko">{kuvat.map((k) => <img key={k.src} src={k.src} alt="" width={120} height={120} data-sovitus={k.sovitus} />)}<b>?</b></span>
);

/** Viikon kuvavisan kortti (kirjasto: hubin päivän peli). */
export function Viikonkortti({ tila, kuvat }: { tila: "tehty" | null; kuvat: ViikonKuva[] }) {
  return (
    <Nostokortti
      peli="viikon-kuvavisa" nimi="Viikon kuvavisa" merkki="Uusi joka viikko" tehtyna="Pelattu" tila={tila}
      nappi={tila ? "Katso tuloksesi" : "Pelaa viikon kuvavisa"} href={tila ? "/kuvavisa/viikko?tarkastele=1" : "/kuvavisa/viikko"}
      kuva={<ViikonKuvat kuvat={kuvat} />}
    />
  );
}

export default function KuvaAaniHub({ paiva, viikko, tilaTeksti, kuvia, kuvat }: {
  /** Helsingin päivä, jolle sivu on tehty. */
  paiva: string;
  /** Viikon tunnus ("2026-53"). */
  viikko: string;
  tilaTeksti: string;
  /** Kysymyksiä viikon visassa. */
  kuvia: number;
  kuvat: ViikonKuva[];
}) {
  const router = useRouter();
  const [tulos, setTulos] = useState<ViikkoTulos | null>(null);
  useEffect(() => {
    const lue = () => { setTulos(lueViikkoTulos(viikko)); if (!document.hidden && helsinginPaiva().iso !== paiva) router.refresh(); };
    lue();
    document.addEventListener("visibilitychange", lue);
    window.addEventListener("pageshow", lue);
    return () => { document.removeEventListener("visibilitychange", lue); window.removeEventListener("pageshow", lue); };
  }, [paiva, viikko, router]);
  return (
    <>
      <div className="hb-tila"><span>{tilaTeksti}</span><span>{tulos ? `Tuloksesi ${tulos.oikein}/${tulos.kysymyksia}` : `${kuvia} kuvaa`}</span></div>
      <Viikonkortti tila={tulos ? "tehty" : null} kuvat={kuvat} />
    </>
  );
}
