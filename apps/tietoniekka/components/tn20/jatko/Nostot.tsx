"use client";
// TULOKSEN NOSTOT, yhteinen osa (Heikki 1.1.2027): kokoelmabanneri ja Kokeile heti -rivi mittauksineen tietovisan tuloksessa
// (visa3/TuloksenNostot.tsx) ja pelien tuloksessa (PelinNostot.tsx). Molemmat ovat hyväksyttyjä osia (Kokoelmabanneri hubeista,
// Promorivi etusivulta). Palvelin antaa ehdokkaat, selain karsii pelatut ja ne, jotka näkyvät jo muualla näkymässä.
// Mittaus: seuraavaksi_tapahtumat, paikat 11 (banneri) ja 12 (Kokeile heti), samat näyttösäännöt kuin seuraavan visan kysymyksellä.
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { PELATTU_TAPAHTUMA, luePelatut } from "@/lib/pelatutPelit";
import { bannerinMaara } from "@/lib/promo/bannerinNimi";
import type { BannerinVisa, Kokoelmabanneri as BannerinData } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { kirjaa12, polkuHrefista } from "@/lib/seuraavaksi/siirto";
import { PAIKKA, type Suositukset } from "@/lib/seuraavaksi/tyypit";
import Kokoelmabanneri from "../kokoelma/Kokoelmabanneri";
import Promorivi from "../promo/Promorivi";
import { KorttiKehote } from "../runko3/Pelattu";
import { useNaytot } from "../suositukset/Suositukset";

/** Näkymän tunniste ja lähdevisa: samat kuin seuraavan visan kysymyksellä, joten näkymän tapahtumat voi yhdistää. */
export type Nakyma = { nakymaId: string; d: Suositukset };

function kirjaa(tapahtuma: "naytto" | "klikkaus", { nakymaId, d }: Nakyma, paikka: number, saanto: string, kohde: string, href?: string) {
  const polku = href && polkuHrefista(href);
  kirjaa12(tapahtuma, {
    nakymaId, pilotti: d.pilotti, kokoelma: d.kokoelma, versio: d.versio, lahde: d.lahde, paikka, saanto, tyyppi: paikka === PAIKKA.kokoelma ? "visa" : "peli",
    /* Päämittari laskee vain seuraavan visan kysymyksen: nämä eivät ole sen kohteita eivätkä sen mittaamattomia. */
    mitattava: true, monikysymys: null, uusinta: null, kohdePolku: polku ? polku.split("/")[1] || "-" : undefined,
  }, kohde);
}

/** Selaimessa pelatut, luetaan heti: tulosnäkymä piirretään vain selaimessa. */
export function usePelatut() {
  const [pelatut, setPelatut] = useState(luePelatut);
  useEffect(() => {
    const lue = () => setPelatut(luePelatut());
    const tapahtumat = [PELATTU_TAPAHTUMA, "storage", "pageshow"];
    tapahtumat.forEach((t) => window.addEventListener(t, lue));
    return () => tapahtumat.forEach((t) => window.removeEventListener(t, lue));
  }, []);
  return pelatut;
}

/** Kahdeksan (tai neljä) visaa: pelaamattomat ensin, vajaat paikat pelatuilla, kauimmin sitten pelattu ensin. */
export function bannerinVisat(ehdokkaat: BannerinVisa[], pelatut: Set<string>, pois: string[]): BannerinVisa[] {
  const jarjestys = [...pelatut];
  const sopivat = ehdokkaat.filter((v) => !pois.includes(v.id) && !pois.includes(v.href));
  const jono = [...sopivat.filter((v) => !pelatut.has(v.id)), ...sopivat.filter((v) => pelatut.has(v.id)).sort((a, b) => jarjestys.indexOf(a.id) - jarjestys.indexOf(b.id))];
  return jono.slice(0, bannerinMaara(jono.length));
}

/** Banneri. `lahde` = data-tn-entry-lähteen alku, esim. "tulos" tai "kumpi-tulos". */
export function TuloksenBanneri({ b, visat, lahde, nakyma }: { b: BannerinData; /** Valitut visat (bannerinVisat). */ visat: BannerinVisa[]; lahde: string; nakyma: Nakyma }) {
  const juuri = useRef<HTMLDivElement>(null);
  const pelatut = usePelatut();
  const saanto = `banneri:${b.kokoelma}`;
  const nahty = () => kirjaa("naytto", nakyma, PAIKKA.kokoelma, saanto, saanto);
  const nahdyt = useNaytot(juuri, saanto, nahty);
  const klikkaus = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a");
    if (!a) return;
    if (!nahdyt.current.has(saanto)) { nahdyt.current.add(saanto); nahty(); }
    const href = a.getAttribute("href") ?? "", visa = visat.find((v) => v.href === href);
    kirjaa("klikkaus", nakyma, PAIKKA.kokoelma, `${saanto}:${visa ? "visat" : "nappi"}`, visa?.id ?? href, href);
  };
  return (
    <div ref={juuri}>
      <div data-sk-kohde={saanto} onClickCapture={klikkaus}><Kokoelmabanneri b={{ ...b, visat }} entry={lahde} merkinta={(id) => pelatut.has(id) && <KorttiKehote id={id} />} /></div>
    </div>
  );
}

const promonAvain = (el: HTMLElement) => el.dataset.promo;
export function KokeileRivi({ kortit, lahde, nakyma }: { kortit: Pelipromo[]; lahde: string; nakyma: Nakyma }) {
  const juuri = useRef<HTMLDivElement>(null);
  const naytto = (avain: string) => kirjaa("naytto", nakyma, PAIKKA.kokeile, `kokeile:${avain}`, avain);
  const nahdyt = useNaytot(juuri, kortit.map((p) => p.avain).join(), (el) => naytto(promonAvain(el) ?? ""), "[data-promo]", promonAvain);
  const klikkaus = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a"), avain = a?.closest<HTMLElement>("[data-promo]")?.dataset.promo;
    if (!a || !avain) return;
    if (!nahdyt.current.has(avain)) { nahdyt.current.add(avain); naytto(avain); }
    kirjaa("klikkaus", nakyma, PAIKKA.kokeile, `kokeile:${avain}`, avain, a.getAttribute("href") ?? "");
  };
  return <div ref={juuri} onClickCapture={klikkaus}><Promorivi promot={kortit} entry={(avain) => `${lahde}:kokeile:${avain}`} tilat /></div>;
}
