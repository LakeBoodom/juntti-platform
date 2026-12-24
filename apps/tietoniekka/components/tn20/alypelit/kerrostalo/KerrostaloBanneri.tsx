"use client";
// BANNERI (etusivu ja visasivut): Kerrostalokyttääjä ja Älypelit-kokoelma (bannerimallit, Heikki 22.12.2026). "Ala rakentaa" avaa päivän
// tehtävän suoraan, "Kaikki älypelit" hubin. Kun päivän tehtävä on ratkaistu tässä selaimessa, nappi vie muihin peleihin.
// Kuva vuorottelee päivittäin (Mikko / Laura). Tekstit HTML:nä, nappi reunaviivalla: lime on Päivän visan.
import { useEffect, useState } from "react";
import Image from "next/image";
import { ALYPELIT_SIVU, alyHref } from "@/lib/alypelit/pelit";
import { ALYPASSI_TAPAHTUMA, alypassinMerkinnat } from "@/lib/alypelit/passi";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { KURKKIJAT, kurkkijaLause, paivanKurkkija } from "@/lib/alypelit/kerrostalo/peli";
import "./kerrostalo-banneri.css";

export default function KerrostaloBanneri({ paiva, entry = "etusivu:kerrostalokyttaaja" }: { paiva: string; entry?: string }) {
  const [ratkaistu, setRatkaistu] = useState(false);
  useEffect(() => {
    const lue = () => setRatkaistu(!!alypassinMerkinnat().kerrostalokyttaaja?.paivan);
    lue();
    window.addEventListener(ALYPASSI_TAPAHTUMA, lue);
    window.addEventListener("pageshow", lue);
    return () => { window.removeEventListener(ALYPASSI_TAPAHTUMA, lue); window.removeEventListener("pageshow", lue); };
  }, []);
  const kuka = paivanKurkkija(paiva);
  const k = KURKKIJAT[kuka];
  const klik = (nappi: "ala-rakentaa" | "kaikki-alypelit" | "muut-alypelit") => () => kirjaaAly("banneri_klikkaus", { peli: "kerrostalokyttaaja", lahde: "banneri", nappi, kuva: kuka });
  return (
    <section className="krt-bnr" data-kuka={kuka} aria-labelledby="krt-bnr-h" data-tn-entry={entry}>
      <div className="krt-bnr-teksti">
        <h2 id="krt-bnr-h">Kerrostalo&shy;kyttääjä</h2>
        <p>{kurkkijaLause(kuka)}</p>
        <div className="krt-bnr-napit">
          {ratkaistu ? (
            <a className="krt-bnr-nappi" href={ALYPELIT_SIVU} onClick={klik("muut-alypelit")}>Pelaa muut älypelit</a>
          ) : (
            <>
              <a className="krt-bnr-nappi" href={alyHref("kerrostalokyttaaja", { pv: paiva, l: "banneri" })} onClick={klik("ala-rakentaa")}>Ala rakentaa</a>
              <a className="krt-bnr-linkki" href={ALYPELIT_SIVU} onClick={klik("kaikki-alypelit")}>Kaikki älypelit</a>
            </>
          )}
        </div>
      </div>
      <div className="krt-bnr-kuva">
        <Image src={k.kuva} alt={k.alt} width={1536} height={1024} sizes="(min-width: 900px) 860px, 145vw" />
      </div>
    </section>
  );
}
