"use client";
// PELIN TULOKSEN NOSTOT, selainosa (Heikki 1.1.2027). Palvelin antaa ehdokkaat järjestyksessä (PelinJalkeen.tsx), tämä ohittaa pelatut ja
// huolehtii, että sama visa ja peli näkyy vain kerran. Piirretään vasta selaimessa, koska valinta riippuu pelihistoriasta.
// Mittaus: seuraavaksi_tapahtumat, versio peli-1.0, paikat 13 (Kokeile visaa), 11 (banneri) ja 12 (Kokeile heti); lähde = peli.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PelattuTila } from "@/components/tn20/runko3/Pelattu";
import { PaaSuositus, useNakymaId, useSuositukset, useSuositusNaytot } from "@/components/tn20/suositukset/Suositukset";
import { alypassinMerkinnat } from "@/lib/alypelit/passi";
import { passinMerkinnat } from "@/lib/karttapassi";
import { PELATTU_TAPAHTUMA, lueHistoria } from "@/lib/pelatutPelit";
import type { Kokoelmabanneri } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { PELIN_VERSIO, type Ehdokas, type Suositukset } from "@/lib/seuraavaksi/tyypit";
import { useAukiOleva } from "@/lib/seuraavapeli/auki";
import type { Levea } from "@/lib/suositukset/jatko";
import { kokoaKokeiltavat, paivanVisaPelattu, type JatkoHistoria, type Peliehdokas } from "@/lib/suositukset/jatkoValinta";
import LeveaVisa from "./LeveaVisa";
import { bannerinVisat, KokeileRivi, TuloksenBanneri } from "./Nostot";

type Props = {
  peli: string;
  kokeile: Ehdokas[];
  banneri: Kokoelmabanneri | null;
  aihepelit: Peliehdokas[]; paivanPelit: Peliehdokas[]; taytto: Pelipromo[];
  paivanVisa: Levea | null; suositut: Levea[];
  /** Kokoelmat linkkeinä. */
  children: ReactNode;
};

/** Lähde data-tn-entry-merkintöihin: pelimuoto riittää, koko tunniste on mittauksessa (merkkiraja 60, lib/seuranta.ts). */
const lahteeksi = (peli: string) => { const [laji, slug] = peli.split(":"); return `${laji === "muu" || laji === "kartta" ? slug : laji}-tulos`; };

function KokeileVisaa({ d, lahto, nakymaId, valitut, lahde }: { d: Suositukset; lahto: string; nakymaId: string; valitut: ReturnType<typeof useSuositukset>; lahde: string }) {
  const juuri = useRef<HTMLDivElement>(null), p = { d, nakymaId, valitut };
  const nahdyt = useSuositusNaytot(juuri, p);
  return <div ref={juuri} className="v3-osio pj-visa" data-tn-entry={`${lahde}:kokeile-visaa`} data-lahto={lahto}><PaaSuositus p={p} nahdyt={nahdyt} muoto="kokeile" /></div>;
}

function useHistoria(): JatkoHistoria {
  const lue = (): JatkoHistoria => ({ ...lueHistoria(), kartta: new Set(Object.keys(passinMerkinnat())), aly: new Set(Object.keys(alypassinMerkinnat())) });
  const [historia, setHistoria] = useState(lue);
  useEffect(() => {
    const paivita = () => setHistoria(lue());
    /* Paluu ehdotetusta pelistä selaimen takaisin-napilla: juuri pelattu vaihtuu seuraavaan. */
    window.addEventListener("pageshow", paivita);
    window.addEventListener(PELATTU_TAPAHTUMA, paivita);
    return () => { window.removeEventListener("pageshow", paivita); window.removeEventListener(PELATTU_TAPAHTUMA, paivita); };
  }, []);
  return historia;
}

function Nostot({ peli, kokeile, banneri, paivanVisa, suositut, children, ...pelit }: Props) {
  const historia = useHistoria(), auki = useAukiOleva(), nakymaId = useNakymaId(), lahde = lahteeksi(peli);
  const paivanPelattu = !!paivanVisa && paivanVisaPelattu(paivanVisa.id, historia), paivanId = paivanVisa?.id;
  /* Päivän visa on omana osionaan, joten se ei ole kysymyskortissa eikä bannerissa. */
  const d = useMemo<Suositukset>(() => ({
    pilotti: "yleinen", kokoelma: banneri?.kokoelma ?? "", versio: PELIN_VERSIO, paa: kokeile.filter((v) => v.id !== paivanId), lisaa: [], toimitus: [], suosittu: [], valinta: null, suosioJakso: null, lahde: peli,
  }), [kokeile, banneri, peli, paivanId]);
  const valitut = useSuositukset(d, peli), kysytty = valitut[0]?.e.id;
  const visat = banneri ? bannerinVisat(banneri.visat, historia.visat, [kysytty, paivanId].filter((x): x is string => !!x)) : [];
  const suosittu = suositut.find((v) => !historia.visat.has(v.id) && v.id !== paivanId && v.id !== kysytty && !visat.some((b) => b.id === v.id)) ?? null;
  const yksi = paivanPelattu || !paivanVisa ? suosittu : paivanVisa, slug = yksi && yksi === paivanVisa ? "paivan-visa" : "suosittu-visa";
  /* Seuraavana auki oleva peli ei ole rivissä (jatko/SeuraavaPeli). */
  const muut = <T,>(l: T[], laji: (p: T) => string) => l.filter((p) => laji(p) !== auki);
  const kortit = kokoaKokeiltavat({ aihepelit: muut(pelit.aihepelit, (p) => p.laji), paivanPelit: muut(pelit.paivanPelit, (p) => p.laji), taytto: muut(pelit.taytto, (p) => p.avain) }, historia), nakyma = { nakymaId, d };
  return (
    <div className="kr3 pj" data-tn-entry={`${lahde}:ehdotukset`}>
      <PelattuTila>
        {valitut.length > 0 && <KokeileVisaa d={d} lahto={peli} nakymaId={nakymaId} valitut={valitut} lahde={lahde} />}
        {banneri && visat.length > 0 && <section className="v3-osio v3-kokoelma" aria-label={banneri.nimi}><TuloksenBanneri b={banneri} visat={visat} lahde={lahde} nakyma={nakyma} /></section>}
        {kortit.length > 0 && (
          <section className="v3-osio v3-kokeile-heti" aria-labelledby="v3-kokeile-heti-h">
            <div className="kr3-otsake"><h2 id="v3-kokeile-heti-h" className="kr3-h2">Kokeile heti</h2></div>
            <div className="v3-kokeile-heti-sis"><KokeileRivi kortit={kortit} lahde={lahde} nakyma={nakyma} /></div>
          </section>
        )}
        {yksi && <LeveaVisa v={yksi} entry={`${lahde}:${slug}`} />}
        {children}
      </PelattuTila>
    </div>
  );
}

export default function PelinNostot(p: Props) {
  const [selaimessa, setSelaimessa] = useState(false);
  useEffect(() => setSelaimessa(true), []);
  return selaimessa ? <Nostot {...p} /> : null;
}
