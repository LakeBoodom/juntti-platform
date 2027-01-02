"use client";
// SEURAAVA PELI AUKI, selainosa: valitsee pelaamattoman (lib/seuraavapeli/valinta.ts), näyttää sen ensimmäisen tehtävän ja vaihtaa aihetta
// paikallaan. Vastaus on linkki peliin (?valinta=), joten peli alkaa vastauksen paljastuksesta. Kortit ovat päällekkäin samassa
// ruudussa: korkeus on korkeimman mukaan eikä hypi. Mittaus: seuraavaksi_tapahtumat, paikka 14, kohde = pelin ja aiheen tunnus.
import { useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { useNakymaId, useNaytot } from "@/components/tn20/suositukset/Suositukset";
import { alypassinMerkinnat } from "@/lib/alypelit/passi";
import { passinMerkinnat } from "@/lib/karttapassi";
import { lueEnnatykset } from "@/lib/kumpi15/tallennus";
import { lueHistoria } from "@/lib/pelatutPelit";
import { kirjaa12, luoSiirto, polkuHrefista, type SkMittaus12 } from "@/lib/seuraavaksi/siirto";
import { PAIKKA, PELIN_VERSIO } from "@/lib/seuraavaksi/tyypit";
import { asetaAuki } from "@/lib/seuraavapeli/auki";
import { SeuraavaEnsin } from "@/lib/seuraavapeli/ensin";
import { kierrosPelattu } from "@/lib/seuraavapeli/kierrokset";
import { vastausHref, type Ehdokas, type SeuraavaData } from "@/lib/seuraavapeli/tyypit";
import { valitseSeuraava, type Avoin } from "@/lib/seuraavapeli/valinta";
import { TehtavaNakyma } from "./Tehtavat";
import "./seuraava.css";

const avaa = (d: SeuraavaData, ensin: string | null): Avoin | null => valitseSeuraava(
  d,
  { ...lueHistoria(), kartta: new Set(Object.keys(passinMerkinnat())), aly: new Set(Object.keys(alypassinMerkinnat())) },
  "yleisvisa" in lueEnnatykset(),
  kierrosPelattu,
  ensin,
);
const tunniste = (el: HTMLElement) => el.dataset.seuraava;

export default function SeuraavaKortti({ d, tassa }: { d: SeuraavaData; /** Peli avautuu samalla sivulla (Tähdet ja legendat): valinta null = pelkkä avaus. */ tassa?: (e: Ehdokas, valinta: string | null) => void }) {
  const [avoin, setAvoin] = useState<Avoin | null>(null);
  const [valittu, setValittu] = useState<{ avain: string; napista: boolean } | null>(null);
  const [nahty, setNahty] = useState(false);
  const ensin = useContext(SeuraavaEnsin);
  const juuri = useRef<HTMLElement>(null), nakymaId = useNakymaId();
  useLayoutEffect(() => {
    const paivita = () => { const a = avaa(d, ensin); setAvoin(a); setValittu(a && { avain: a.napit[0].avain, napista: false }); };
    paivita();
    /* Paluu pelistä Takaisin-napilla: juuri pelattu vaihtuu seuraavaan. */
    const paluu = (e: PageTransitionEvent) => { if (e.persisted) paivita(); };
    window.addEventListener("pageshow", paluu);
    return () => window.removeEventListener("pageshow", paluu);
  }, [d, ensin]);
  const auki = avoin?.napit.find((e) => e.avain === valittu?.avain) ?? avoin?.napit[0];
  const muoto = auki?.muoto ?? avoin?.ryhma.muoto ?? null;
  useEffect(() => { asetaAuki(muoto); return () => asetaAuki(null); }, [muoto]);
  const mittaus = (e: Ehdokas): Omit<SkMittaus12, "monikysymys" | "uusinta"> => ({
    nakymaId, pilotti: "yleinen", kokoelma: "", versio: PELIN_VERSIO, lahde: d.peli, paikka: PAIKKA.seuraavaPeli, tyyppi: "peli", mitattava: true,
    saanto: `seuraava|${valittu?.napista ? "nappi" : "ehdotus"}`, kohdePolku: polkuHrefista(e.href).split("/")[1],
  });
  useNaytot(juuri, auki?.avain ?? "", () => { if (auki) { setNahty(true); kirjaa12("naytto", mittaus(auki), auki.avain); } }, "[data-seuraava]", tunniste);
  if (!avoin || !auki) return null;

  const { ryhma, napit } = avoin;
  const lahto = () => {
    const m = mittaus(auki);
    luoSiirto({ kohde: polkuHrefista(auki.href), mittaus: { ...m, monikysymys: true, uusinta: false } });
    kirjaa12("klikkaus", m, auki.avain);
  };
  const vaihda = (e: Ehdokas) => (ev: MouseEvent) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button) return;
    ev.preventDefault();
    setValittu({ avain: e.avain, napista: true });
  };
  /* Seuraava sivu valmiiksi, kun kortti on näkyvissä. Useamman vastauksen pelistä ei haeta jokaista. */
  const osoitteet = auki.tehtava.laji === "kumpi" ? ["1", "2"].map((v) => vastausHref(auki.href, v)) : auki.tehtava.laji === "lauta" ? [auki.href] : [];
  return (
    <section ref={juuri} className="sp" data-savy={auki.savy ?? ryhma.savy} aria-labelledby="sp-h" data-tn-entry={`${d.peli.split(":")[0]}-tulos:seuraava`}>
      <div className="sp-otsake">
        <h2 id="sp-h">{ryhma.otsikko}</h2>
        {ryhma.kaikki && <a href={ryhma.kaikki.href}>{ryhma.kaikki.teksti}</a>}
      </div>
      <div className="sp-kehys" data-seuraava={auki.avain}>
        {napit.map((e) => (
          <div key={e.avain} className="sp-kortti" data-auki={e === auki || undefined} inert={e !== auki}>
            <div className="sp-yla"><span className="sp-merkki">{e.merkki}</span>{e.laskuri && <span className="sp-laskuri">{e.laskuri}</span>}</div>
            <TehtavaNakyma t={e.tehtava} href={e.href} nimet={d.nimet} kuvat={e === auki} onLahto={lahto} tassa={tassa && ((v) => tassa(e, v))} />
          </div>
        ))}
      </div>
      {napit.length > 1 && (
        <ul className="sp-aiheet" aria-label="Aiheet">
          {napit.map((e) => <li key={e.avain}><a href={e.href} aria-current={e === auki || undefined} onClick={vaihda(e)}>{e.nimi}</a></li>)}
        </ul>
      )}
      {nahty && !tassa && osoitteet.length > 0 && (
        <script key={auki.avain} type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({ prefetch: [{ source: "list", urls: osoitteet, eagerness: "immediate" }] }).replace(/</g, "\\u003c") }} />
      )}
    </section>
  );
}
