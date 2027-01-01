"use client";
// TIETOVISAN TULOKSEN NOSTOT (Heikki 1.1.2027): visan oman kokoelman banneri ja Kokeile heti -rivi. Molemmat ovat hyväksyttyjä osia
// (Kokoelmabanneri hubeista, Promorivi etusivulta). Palvelin antaa ehdokkaat (lib/promo/kokoelmabannerit.ts tuloksenBanneri,
// lib/visa3/samasta.ts ja paiva.ts), selain karsii pelatut ja ne, jotka näkyvät jo muualla näkymässä.
// Mittaus: seuraavaksi_tapahtumat, paikat 11 (banneri) ja 12 (Kokeile heti), samat näyttösäännöt kuin seuraavan visan kysymyksellä.
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { PELATTU_TAPAHTUMA, luePelatut } from "@/lib/pelatutPelit";
import { bannerinMaara } from "@/lib/promo/bannerinNimi";
import type { BannerinVisa, Kokoelmabanneri as BannerinData } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { kirjaa12, polkuHrefista } from "@/lib/seuraavaksi/siirto";
import { PAIKKA, type Suositukset } from "@/lib/seuraavaksi/tyypit";
import { SUOSITTELEE } from "@/lib/suositukset/suosittelee";
import type { Paiva3, Samastapeli3, Tulos3 } from "@/lib/visa3/tyypit";
import Kokoelmabanneri from "../kokoelma/Kokoelmabanneri";
import Promorivi from "../promo/Promorivi";
import { KorttiKehote } from "../runko3/Pelattu";
import { useNaytot } from "../suositukset/Suositukset";
import { haePaiva, usePaiva } from "./JaettuLohko";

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
function usePelatut() {
  const [pelatut, setPelatut] = useState(luePelatut);
  useEffect(() => {
    const lue = () => setPelatut(luePelatut());
    const tapahtumat = [PELATTU_TAPAHTUMA, "storage", "pageshow"];
    tapahtumat.forEach((t) => window.addEventListener(t, lue));
    return () => tapahtumat.forEach((t) => window.removeEventListener(t, lue));
  }, []);
  return pelatut;
}

/** Ajankohtaista nyt -osion visat: id:t ja osoitteet. */
const paivanVisat = (p: Paiva3 | null) => (p ? [p.visa?.quizId, p.sankari?.quizId, ...p.tapahtumat.map((t) => t.href)].filter((x): x is string => !!x) : []);

/** Kahdeksan (tai neljä) visaa: pelaamattomat ensin, vajaat paikat pelatuilla, kauimmin sitten pelattu ensin. */
export function bannerinVisat(ehdokkaat: BannerinVisa[], pelatut: Set<string>, pois: string[]): BannerinVisa[] {
  const jarjestys = [...pelatut];
  const sopivat = ehdokkaat.filter((v) => !pois.includes(v.id) && !pois.includes(v.href));
  const jono = [...sopivat.filter((v) => !pelatut.has(v.id)), ...sopivat.filter((v) => pelatut.has(v.id)).sort((a, b) => jarjestys.indexOf(a.id) - jarjestys.indexOf(b.id))];
  return jono.slice(0, bannerinMaara(jono.length));
}

/* ── Kokoelmabanneri ja visan henkilön tai kaupungin oma sivu ── */
export function Kokoelma({ b, linkki, pois, nakyma }: { b: BannerinData | null; linkki: Tulos3["linkki"]; /** Seuraavan visan kysymys. */ pois: string[]; nakyma: Nakyma }) {
  const juuri = useRef<HTMLElement>(null);
  const pelatut = usePelatut();
  const [paiva, setPaiva] = useState<Paiva3 | null>(null);
  useEffect(() => { let elossa = true; void haePaiva().then((p) => { if (elossa) setPaiva(p); }); return () => { elossa = false; }; }, []);
  const poissa = pois.join();
  const visat = useMemo(() => (b ? bannerinVisat(b.visat, pelatut, [...poissa.split(","), ...paivanVisat(paiva)]) : []), [b, pelatut, poissa, paiva]);
  const nakyy = b && visat.length > 0 ? b : null;
  const saanto = `banneri:${nakyy?.kokoelma ?? ""}`;
  const nahty = () => kirjaa("naytto", nakyma, PAIKKA.kokoelma, saanto, saanto);
  const nahdyt = useNaytot(juuri, saanto, nahty);
  const klikkaus = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a");
    if (!a || !nakyy) return;
    if (!nahdyt.current.has(saanto)) { nahdyt.current.add(saanto); nahty(); }
    const href = a.getAttribute("href") ?? "", visa = visat.find((v) => v.href === href);
    kirjaa("klikkaus", nakyma, PAIKKA.kokoelma, `${saanto}:${visa ? "visat" : "nappi"}`, visa?.id ?? href, href);
  };
  /* Henkilön tai kaupungin oma sivu. Kokoelmaan vie bannerin nappi. */
  const omaSivu = !nakyy || !linkki.href.startsWith("/kokoelma");
  return (
    <section ref={juuri} className="v3-osio v3-kokoelma" aria-label={nakyy?.nimi ?? linkki.teksti}>
      {nakyy && <div data-sk-kohde={saanto} onClickCapture={klikkaus}><Kokoelmabanneri b={{ ...nakyy, visat }} entry="tulos" merkinta={(id) => pelatut.has(id) && <KorttiKehote id={id} />} /></div>}
      {omaSivu && <a className="kr3-kaikki" href={linkki.href} data-tn-entry="visasivu3:kokoelma:tulos">{linkki.teksti} <span aria-hidden="true">→</span></a>}
    </section>
  );
}

/* ── Kokeile heti: saman aiheen pelit, Aikamatka ja etusivun kierto ── */
const KORTTEJA = 4, SAMAA_AIHETTA = 2;

/** Neljä eri pelimuotoa. `pois` = pelit, jotka näkyvät jo muualla. */
export function kokeiltavat(aiheen: Samastapeli3[], taytto: Pelipromo[], pois: string[]): Pelipromo[] {
  const aihe = aiheen.filter((p) => !pois.includes(p.laji)).slice(0, SAMAA_AIHETTA);
  const varatut = new Set<string>([...pois, ...aihe.map((p) => p.laji)]);
  return [...aihe.map((p) => p.promo), ...taytto.filter((p) => !varatut.has(p.avain))].slice(0, KORTTEJA);
}

const promonAvain = (el: HTMLElement) => el.dataset.promo;
export function KokeileHeti({ pelit, oma, nakyma }: { pelit: Samastapeli3[]; /** Visan oma kokoelma: Aikamatkan visan jälkeen ei Aikamatkaa. */ oma: string; nakyma: Nakyma }) {
  const { ref, paiva } = usePaiva();
  const pois = [paiva?.saa && "saaniekka", paiva?.kelikamera && "kelikamera", oma === "/aikamatka" && "aikamatka"].filter((x): x is string => !!x);
  const kortit = paiva === undefined ? [] : kokeiltavat(pelit, paiva?.kokeile ?? [], pois);
  const naytto = (avain: string) => kirjaa("naytto", nakyma, PAIKKA.kokeile, `kokeile:${avain}`, avain);
  const nahdyt = useNaytot(ref, kortit.map((p) => p.avain).join(), (el) => naytto(promonAvain(el) ?? ""), "[data-promo]", promonAvain);
  const klikkaus = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a"), avain = a?.closest<HTMLElement>("[data-promo]")?.dataset.promo;
    if (!a || !avain) return;
    if (!nahdyt.current.has(avain)) { nahdyt.current.add(avain); naytto(avain); }
    kirjaa("klikkaus", nakyma, PAIKKA.kokeile, `kokeile:${avain}`, avain, a.getAttribute("href") ?? "");
  };
  /* Pelit linkkeinä, kunnes päivän kortit ovat täällä, ja niiden tilalla, jos haku ei onnistu. */
  const linkit = paiva ? [] : SUOSITTELEE.filter((s) => !s.voimassa && s.kohde !== "tupla" && !pois.includes(s.kohde) && !kortit.some((k) => k.avain === s.kohde)).slice(0, KORTTEJA - kortit.length);
  if (!kortit.length && !linkit.length) return null;
  return (
    <section ref={ref} className="v3-osio v3-kokeile-heti" aria-labelledby="v3-kokeile-heti-h" aria-busy={paiva === undefined || undefined}>
      <div className="kr3-otsake"><h2 id="v3-kokeile-heti-h" className="kr3-h2">Kokeile heti</h2></div>
      <div className="v3-kokeile-heti-sis" onClickCapture={klikkaus}>
        {kortit.length > 0 && <Promorivi promot={kortit} entry={(avain) => `tulos:kokeile:${avain}`} tilat />}
        {linkit.length > 0 && (
          <div className="v3-kokeile-linkit">
            {linkit.map((s) => <a key={s.kohde} className="kr3-kaikki" href={s.href} data-tn-entry={`tulos:kokeile:${s.kohde}`}>{`${s.nimi} →`}</a>)}
          </div>
        )}
      </div>
    </section>
  );
}
