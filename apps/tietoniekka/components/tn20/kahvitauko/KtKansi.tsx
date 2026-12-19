"use client";
// KAHVITAUKO 1.1 — kansi (proto 1.1 home(): keltainen lehtiotsikko, pääjuttu + otsikkorivit, tumma nauha ja lime CTA).
// Mallit taysi (pääjuttu + nauha + 2 laattaa), kaksi (pääjuttu + 1 laatta) ja yksi (pääjuttu + Myös tänään).
// Kohdistus kelvollinen → nostot ovat nappeja, jotka avaavat oman kysymyksensä; muuten tekstiä ja vain aloitusnappi.
// Kuvaton kansi on typografinen: pääjutun otsikko suurimpana paperilla, puuttuvaa kuvaa ei korvata. Kuvallisessa
// pääjutussa teksti on tummalla liukuvärillä (luettava myös kuvan vaaleassa reunassa); kuvan latausvirhe → tumma pohja.
// KORTTISÄÄNTÖ: pääotsikon rivit ≤ 12 merkkiä (kanta) eivät rivity; koko lasketaan pisimmästä rivistä (--lw) ja
// tekstialueen leveydestä (container, cqi). Kalibrointi kahvitauko.css.
import { useState, type CSSProperties, type ReactNode } from "react";
import { Nuoli } from "@/components/tn20/tanaan/Seitsemas";
import type { KtEteneminen, Painos } from "@/lib/kahvitauko/tyypit";
import type { KtPutki } from "@/lib/kahvitauko/tallennus";

// Vain välilyönti katkaisee: Safari ei katkaise yhdysmerkistä tai ajatusviivasta keep-all-otsikossa (KORTTISÄÄNTÖ 4).
const pisin = (t: string) => Math.max(1, ...t.split(/\s+/).map((w) => w.length));

export default function KtKansi({ painos, pvPitka, e, ladattu, oikein, putki, onAvaa }: {
  painos: Painos;
  pvPitka: string;
  e: KtEteneminen;
  ladattu: boolean;
  oikein: number;
  putki: KtPutki | null;
  onAvaa: (nro: number | null) => void;
}) {
  const [kuvaVirhe, setKuvaVirhe] = useState<Record<string, boolean>>({});
  const kansi = painos.kansi;
  const ko = painos.kohdistus;
  const vastattu = (n: number) => (n <= 6 ? e.valinnat[n - 1] != null : !!e.q7);
  const aloitettu = e.valinnat.some((v) => v != null);
  const cta = !ladattu ? "Pelaa päivän visa" : e.valmis ? `Katso tulos · ${oikein}/7` : aloitettu ? "Jatka päivän visaa" : "Pelaa päivän visa";

  /** Nosto: koko alue on nappi vain kelvollisella kohdistuksella (numero datasta, ei otsikosta). Nappi on peittokerros
   *  (otsikko pysyy otsikkona; button ei saa sisältää otsikkoelementtiä). */
  const nosto = (nro: number | null | undefined, luokka: string, sisalto: ReactNode, nimi: string, key?: string) => (
    <div key={key} className={`${luokka}${nro ? " kt-nosto" : ""}`} data-nro={nro ?? undefined}>
      {sisalto}
      {nro && ladattu && vastattu(nro) && <span className="kt-tehty" aria-hidden="true">✓</span>}
      {nro && (
        <button type="button" className="kt-peitto" onClick={() => onAvaa(nro)}
          aria-label={`${nimi}${ladattu && vastattu(nro) ? " (vastattu)" : ""}`} />
      )}
    </div>
  );

  const pj = kansi?.paajuttu;
  const pjKuva = pj?.kuva && !kuvaVirhe.pj ? pj.kuva : null;
  const rivit = pj?.rivit ?? [painos.kysymykset[0].juonto];
  const lw = Math.max(...rivit.map((r) => r.length));
  const laatat = !kansi || kansi.malli === "yksi" ? [] : kansi.laatat.slice(0, kansi.malli === "kaksi" ? 1 : 2);
  const nauha = kansi?.malli === "taysi" ? kansi.nauha : null;
  const myos = kansi?.malli === "yksi" && kansi.myos?.length ? kansi.myos : null;

  return (
    <article className="kt-lehti" aria-labelledby="kt-paa-h">
      <header className="kt-yla">
        <span className="kt-nimio" aria-hidden="true">Päivän visa</span>
        <span className="kt-pvm">
          {painos.esikatselu && <span className="kt-esi">Esikatselu{painos.luonnos ? " · luonnos" : ""}</span>}
          <span>{pvPitka}</span>
          {painos.juhla && <span className="kt-juhla">{painos.juhla}</span>}
          {putki && putki.pituus >= 2 && <span className="kt-putki">✓ {putki.pituus} päivän visaputki</span>}
        </span>
      </header>
      <div className={`kt-aukeama${laatat.length + (nauha ? 1 : 0) + (myos ? 1 : 0) === 0 ? " yksin" : ""}`}>
        {nosto(ko?.paajuttu, `kt-paa${pjKuva ? " kuva" : " typo"}`, (
          <>
            {pjKuva && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="kt-paa-img" src={pjKuva} alt={pj?.kuva_alt ?? ""} fetchPriority="high" decoding="async" onError={() => setKuvaVirhe((v) => ({ ...v, pj: true }))} />
            )}
            <span className="kt-paa-teksti">
              {pj?.karki && <span className="kt-karki">{pj.karki}</span>}
              <h2 className="kt-paa-h" id="kt-paa-h" style={{ "--lw": lw } as CSSProperties}>
                {rivit.map((r, i) => <span key={i} className="kt-paa-rivi">{r}</span>)}
              </h2>
              {pj?.tarra && <span className="kt-tarra">{pj.tarra}</span>}
            </span>
          </>
        ), rivit.join(" "))}
        {(nauha || laatat.length > 0 || myos) && (
          <div className="kt-rivit">
            {nauha && nosto(ko?.nauha, "kt-rivi", (
              <span className="kt-rivi-teksti">
                <span className="kt-rivi-h" style={{ "--lw": pisin(nauha.a) } as CSSProperties}>{nauha.a}</span>
                <span className="kt-rivi-p">{nauha.b}</span>
              </span>
            ), nauha.a, "nauha")}
            {laatat.map((t, i) => {
              const kuva = t.kuva && !kuvaVirhe[`l${i}`] ? t.kuva : null;
              return nosto(ko?.laatat?.[i], `kt-rivi${kuva ? " kuva" : ""}`, (
                <>
                  <span className="kt-rivi-teksti">
                    {t.koukku && <span className="kt-rivi-k">{t.koukku}</span>}
                    <span className="kt-rivi-h" style={{ "--lw": pisin(t.otsikko) } as CSSProperties}>{t.otsikko}</span>
                    <span className="kt-rivi-p">{t.alarivi}</span>
                  </span>
                  {kuva && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="kt-rivi-img" src={kuva} alt={t.kuva_alt ?? ""} decoding="async" onError={() => setKuvaVirhe((v) => ({ ...v, [`l${i}`]: true }))} />
                  )}
                </>
              ), t.otsikko, `l${i}`);
            })}
            {myos && (
              <div className="kt-myos">
                <span className="kt-rivi-k">Myös tänään</span>
                <ul>{myos.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="kt-nauha">
        <button type="button" className="tn-cta-lime kt-pelaa" onClick={() => onAvaa(null)}>{cta} <Nuoli /></button>
      </div>
    </article>
  );
}
